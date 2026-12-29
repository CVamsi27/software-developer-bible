// This ledger and the worker's local state have independent transactions.
import { DatabaseSync } from "node:sqlite";

export const retentionHours = 24;

export function openProvider(path) {
  const db = new DatabaseSync(path, { timeout: 5000 });
  db.exec(`
    CREATE TABLE IF NOT EXISTS receipts (
      id INTEGER PRIMARY KEY, tenant TEXT, refund TEXT, invoice TEXT, cents INTEGER
    );
    CREATE TABLE IF NOT EXISTS remembered (
      key TEXT PRIMARY KEY, receipt INTEGER REFERENCES receipts(id), expires INTEGER
    );
  `);
  return db;
}

// Logical time advances between deliveries. A receipt outlives the key that
// can replay it. Identical requests do not extend the provider's window.
export function issue(db, key, job, hour, beforeCommit = () => {}) {
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("DELETE FROM remembered WHERE expires <= ?").run(hour);
    const prior = db.prepare(`
      SELECT r.* FROM remembered m JOIN receipts r ON m.receipt = r.id WHERE m.key = ?
    `).get(key);
    const fields = ["tenant", "refund", "invoice", "cents"];
    if (prior && fields.some(field => prior[field] !== job[field])) {
      throw new Error("Idempotency key conflicts with the original refund");
    }
    let receipt = prior?.id;
    if (!prior) {
      receipt = db.prepare(`
        INSERT INTO receipts (tenant, refund, invoice, cents) VALUES (?, ?, ?, ?)
      `).run(job.tenant, job.refund, job.invoice, job.cents).lastInsertRowid;
      db.prepare("INSERT INTO remembered VALUES (?, ?, ?)").run(key, receipt, hour + retentionHours);
    }
    beforeCommit();
    db.exec("COMMIT");
    return receipt;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
