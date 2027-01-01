import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { keyedPool } from "./pool.mjs";
import { partitionBatch } from "./checkpoint.mjs";
import { stockProjection } from "./stock.mjs";

test("A2 waits for A1 while B and C share the second slot", async () => {
  const pool = keyedPool({ parallel: 2, capacity: 4 });
  const a = Promise.withResolvers();
  const b = Promise.withResolvers();
  const bothRunning = Promise.withResolvers();
  const starts = [];
  const run = (key, label, gate) => pool.submit(key, () => {
    starts.push(label);
    if (starts.length === 2) bothRunning.resolve();
    return gate?.promise;
  });
  const first = run("A", "A1", a);
  const second = run("A", "A2");
  const third = run("B", "B1", b);
  const fourth = run("C", "C1");
  await bothRunning.promise;
  assert.deepEqual(starts, ["A1", "B1"]);
  b.resolve();
  await Promise.all([third, fourth]);
  assert.deepEqual(starts, ["A1", "B1", "C1"]);
  a.resolve("saved");
  assert.equal(await first, "saved");
  await second;
  assert.deepEqual(starts, ["A1", "B1", "C1", "A2"]);
});

test("a busy key rejoins behind waiting keys even after a throw or rejection", async () => {
  const pool = keyedPool({ parallel: 1, capacity: 4 });
  const starts = [];
  const jobs = [
    pool.submit("A", () => { starts.push("A1"); throw new Error("invalid"); }),
    pool.submit("A", async () => { starts.push("A2"); throw new Error("busy"); }),
    pool.submit("A", () => starts.push("A3")),
    pool.submit("B", () => starts.push("B1")),
  ];
  const results = await Promise.allSettled(jobs);
  assert.deepEqual(starts, ["A1", "B1", "A2", "A3"]);
  assert.deepEqual(results.map(r => r.reason?.message), ["invalid", "busy", undefined, undefined]);
  assert.equal(await pool.submit("A", () => 42), 42);
});

test("capacity includes queued jobs, and closing seals admission before draining", async () => {
  const pool = keyedPool({ parallel: 2, capacity: 2 });
  const first = Promise.withResolvers();
  const last = Promise.withResolvers();
  const one = pool.submit("A", () => first.promise);
  const two = pool.submit("A", () => last.promise);
  let refusedStarts = 0;
  await assert.rejects(pool.submit("B", () => refusedStarts++), /full/);
  const draining = pool.close();
  let drained = false;
  draining.then(() => { drained = true; });
  first.resolve();
  await one;
  assert.equal(pool.close(), draining);
  await assert.rejects(pool.submit("B", () => refusedStarts++), /closed/);
  assert.equal(drained, false);
  last.reject(new Error("unsaved"));
  await assert.rejects(two, /unsaved/);
  await draining;
  assert.equal(drained, true);
  assert.equal(refusedStarts, 0);
});

test("idle close resolves and invalid limits cannot strand accepted work", async () => {
  for (const value of [0, -1, 1.5, Infinity]) {
    assert.throws(() => keyedPool({ parallel: value, capacity: 1 }), RangeError);
    assert.throws(() => keyedPool({ parallel: 1, capacity: value }), RangeError);
  }
  const pool = keyedPool({ parallel: 1, capacity: 1 });
  await assert.rejects(pool.submit("A", null), TypeError);
  await pool.close();
  await assert.rejects(pool.submit("A", () => 1), /closed/);
});

test("only the finished prefix advances, in all six completion orders", () => {
  const offsets = [40n, 42n, 47n];
  for (const first of offsets) {
    for (const second of offsets.filter(x => x !== first)) {
      const last = offsets.find(x => x !== first && x !== second);
      const batch = partitionBatch(offsets, 50n);
      const unfinished = new Set(offsets);
      assert.equal(batch.candidate(), 40n);
      for (const offset of [first, second, last]) {
        unfinished.delete(offset);
        assert.equal(batch.complete(offset), true);
        assert.equal(batch.complete(offset), false);
        assert.equal(batch.candidate(), offsets.find(x => unfinished.has(x)) ?? 50n);
      }
    }
  }
});

test("an old callback cannot move a new assignment at the same offset", () => {
  const n = 2n ** 53n;
  const old = partitionBatch([n, n + 1n], n + 3n);
  old.complete(n);
  assert.equal(old.candidate(), n + 1n);
  old.revoke();
  const current = partitionBatch([n + 1n], n + 3n);
  assert.equal(old.complete(n + 1n), false);
  assert.equal(old.candidate(), null);
  assert.equal(current.candidate(), n + 1n);
});

test("refuse ambiguous fetches and unknown completions", () => {
  for (const offsets of [[], [1], [-1n], [1n, 1n], [2n, 1n], [3n]]) {
    assert.throws(() => partitionBatch(offsets, 3n), RangeError);
  }
  assert.throws(() => partitionBatch([1n], 3), RangeError);
  const offsets = [40n, 47n];
  const batch = partitionBatch(offsets, 50n);
  offsets[0] = 99n;
  assert.throws(() => batch.complete(42n), RangeError);
  assert.equal(batch.candidate(), 40n);
});

const a1 = { tenant: "shop", sku: "A", id: "receipt", version: 1, delta: 10 };
const a2 = { tenant: "shop", sku: "A", id: "sale", version: 2, delta: -3 };
const b1 = { tenant: "shop", sku: "B", id: "delivery", version: 1, delta: 5 };

test("a gap can be repaired, a replay is harmless, and conflicting events fail", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const stock = stockProjection(db);
  assert.throws(() => stock.apply(a2), /gap/);
  assert.equal(stock.apply(a1), "applied");
  assert.equal(stock.apply(a2), "applied");
  assert.equal(stock.apply(a1), "duplicate");
  assert.throws(() => stock.apply({ ...a1, delta: 9 }), /identity conflict/);
  assert.throws(() => stock.apply({ ...a1, sku: "B" }), /identity conflict/);
  assert.throws(() => stock.apply({ ...a2, id: "other" }), /version conflict/);
  assert.equal(stock.apply({ ...a1, tenant: "another" }), "applied");
  assert.deepEqual(stock.get("shop", "A"), { version: 2, units: 7 });
  assert.deepEqual(stock.get("another", "A"), { version: 1, units: 10 });
});

test("a failed stock write also rolls back its inbox entry", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const stock = stockProjection(db);
  db.exec(`CREATE TRIGGER fail_write BEFORE INSERT ON stock
           BEGIN SELECT RAISE(ABORT, 'write failed'); END`);
  assert.throws(() => stock.apply(a1), /write failed/);
  assert.equal(db.isTransaction, false);
  assert.equal(db.prepare("SELECT count(*) AS n FROM inbox").get().n, 0);
  db.exec("DROP TRIGGER fail_write");
  assert.equal(stock.apply(a1), "applied");
  assert.deepEqual(stock.get("shop", "A"), { version: 1, units: 10 });
});

test("invalid or imprecise deltas cannot poison the next retry", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const stock = stockProjection(db);
  assert.throws(() => stock.apply({ ...a1, delta: 1.5 }), RangeError);
  assert.throws(() => stock.apply({ ...a1, version: 0 }), RangeError);
  stock.apply({ ...a1, delta: Number.MAX_SAFE_INTEGER });
  assert.throws(() => stock.apply({ ...a2, delta: 1 }), RangeError);
  assert.equal(stock.apply(a2), "applied");
  assert.equal(stock.get("shop", "A").units, Number.MAX_SAFE_INTEGER - 3);
});

function temporaryStockFile(t) {
  const dir = mkdtempSync(join(tmpdir(), "ordered-worker-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, "stock.sqlite");
}

test("a second writer must retry against the first writer's committed state", t => {
  const file = temporaryStockFile(t);
  const owner = new DatabaseSync(file);
  const other = new DatabaseSync(file, { timeout: 0 });
  try {
    const first = stockProjection(owner);
    const second = stockProjection(other);
    owner.exec("BEGIN IMMEDIATE");
    assert.throws(() => second.apply(a1), /locked/);
    owner.exec("ROLLBACK");
    assert.equal(first.apply(a1), "applied");
    assert.equal(second.apply(a1), "duplicate");
    assert.equal(second.get("shop", "A").units, 10);
  } finally {
    other.close();
    owner.close();
  }
});

test("B commits before A fails, then a new worker replays from 40", async t => {
  const file = temporaryStockFile(t);
  async function attempt(holdFirst) {
    const db = new DatabaseSync(file);
    const stock = stockProjection(db);
    const pool = keyedPool({ parallel: 2, capacity: 3 });
    const offsets = [40n, 42n, 47n];
    const batch = partitionBatch(offsets, 50n);
    const jobs = [a1, a2, b1].map((event, i) =>
      pool.submit(event.sku, async () => {
        if (i === 0) await holdFirst?.promise;
        const result = stock.apply(event);
        batch.complete(offsets[i]);
        return result;
      })
    );
    const settled = Promise.allSettled(jobs);
    try {
      if (holdFirst) {
        assert.equal(await jobs[2], "applied");
        assert.equal(batch.candidate(), 40n);
        holdFirst.reject(new Error("A unavailable"));
      }
      await pool.close();
      return {
        outcomes: (await settled).map(r => r.status === "fulfilled" ? r.value : r.reason.message),
        next: batch.candidate(),
        units: [stock.get("shop", "A").units, stock.get("shop", "B").units],
      };
    } finally {
      db.close();
    }
  }

  assert.deepEqual(await attempt(Promise.withResolvers()), {
    outcomes: ["A unavailable", "version gap", "applied"], next: 40n, units: [0, 5],
  });
  assert.deepEqual(await attempt(), {
    outcomes: ["applied", "applied", "duplicate"], next: 50n, units: [7, 5],
  });
});
