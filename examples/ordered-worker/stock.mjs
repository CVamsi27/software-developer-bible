// One projection and one trusted producer namespace per tenant. Callers
// supply validated text identifiers. This connection owns its transactions.
export function stockProjection(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stock (
      tenant TEXT NOT NULL, sku TEXT NOT NULL, version INTEGER NOT NULL, units INTEGER NOT NULL,
      PRIMARY KEY (tenant, sku)
    );
    CREATE TABLE IF NOT EXISTS inbox (
      tenant TEXT NOT NULL, id TEXT NOT NULL, sku TEXT NOT NULL, version INTEGER NOT NULL,
      delta INTEGER NOT NULL, PRIMARY KEY (tenant, id)
    );
  `);
  const read = db.prepare("SELECT version, units FROM stock WHERE tenant = ? AND sku = ?");
  const seen = db.prepare("SELECT sku, version, delta FROM inbox WHERE tenant = ? AND id = ?");
  const remember = db.prepare("INSERT INTO inbox (tenant, id, sku, version, delta) VALUES (?, ?, ?, ?, ?)");
  const save = db.prepare(`
    INSERT INTO stock (tenant, sku, version, units) VALUES (?, ?, ?, ?)
    ON CONFLICT (tenant, sku) DO UPDATE SET version = excluded.version, units = excluded.units
  `);

  function get(tenant, sku) {
    const row = read.get(tenant, sku);
    return row ? { ...row } : { version: 0, units: 0 };
  }

  function apply({ tenant, id, sku, version, delta }) {
    if (!Number.isSafeInteger(version) || version < 1 || !Number.isSafeInteger(delta)) {
      throw new RangeError("expected a positive version and an integer delta within safe range");
    }
    // Acquire the SQLite writer before checking either identity or version.
    db.exec("BEGIN IMMEDIATE");
    try {
      const prior = seen.get(tenant, id);
      if (prior) {
        if (prior.sku !== sku || prior.version !== version || prior.delta !== delta) {
          throw new Error("identity conflict");
        }
        db.exec("COMMIT");
        return "duplicate";
      }

      const current = get(tenant, sku);
      if (version <= current.version) throw new Error("version conflict");
      if (version !== current.version + 1) throw new Error("version gap");
      const units = current.units + delta;
      if (!Number.isSafeInteger(units)) throw new RangeError("unit count outside safe range");
      remember.run(tenant, id, sku, version, delta);
      save.run(tenant, sku, version, units);
      db.exec("COMMIT");
      return "applied";
    } catch (error) {
      if (db.isTransaction) db.exec("ROLLBACK");
      throw error;
    }
  }

  return { apply, get };
}
