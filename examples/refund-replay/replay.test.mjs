import test from "node:test";
import assert from "node:assert/strict";
import { replay, recorded, sweep } from "./replay.mjs";
import { issue, openProvider } from "./provider.mjs";

const runs = sweep();

test("all 24 runs in the offline viewer match new process and database observations", () => {
  assert.equal(runs.length, 24);
  assert.equal(new Set(runs.map(x => [x.cut, x.hour, x.policy].join("/"))).size, 24);
  assert.deepEqual(recorded(), runs);
});

test("an uncommitted insert rolls back, and a committed receipt survives the crash", () => {
  for (const { cut, first } of runs) {
    const count = Number(cut === "committed" || cut === "saved");
    assert.deepEqual(first, {
      state: cut === "saved" ? "settled" : "sending",
      receipt: cut === "saved" ? 1 : null,
      count, cents: 2500 * count,
    });
  }
});

test("the local success flag can hide a duplicate even with a stable but expired key", () => {
  const duplicates = runs.filter(x => x.final.count > 1);
  assert.deepEqual(duplicates.map(x => [x.cut, x.hour, x.policy]), [
    ["committed", 23, "delivery"], ["committed", 24, "delivery"], ["committed", 24, "refund"],
  ]);
  for (const { cut, hour, policy, first, final } of runs) {
    const held = policy === "guard" && hour === 24 && cut !== "saved";
    if (held) {
      assert.deepEqual(final, { ...first, state: "review" });
    } else {
      assert.equal(final.state, "settled");
      assert.ok([1, 2].includes(final.count));
      assert.equal(final.receipt, final.count);
      assert.equal(final.cents, 2500 * final.count);
    }
  }
});

test("waiting for reconciliation sacrifices automatic completion on two missed refunds", () => {
  const held = runs.filter(x => x.final.state === "review");
  assert.deepEqual(held.map(x => [x.cut, x.final.cents]), [
    ["before", 0], ["inside", 0], ["committed", 2500],
  ]);
});

test("a remembered key rejects different payloads and replay does not renew its lifetime", t => {
  const db = openProvider(":memory:");
  t.after(() => db.close());
  const job = { tenant: "a", refund: "R", invoice: "I", cents: 2500 };
  assert.equal(issue(db, "k", job, 0), 1);
  for (const patch of [{ tenant: "b" }, { refund: "R2" }, { invoice: "I2" }, { cents: 1 }]) {
    assert.throws(() => issue(db, "k", { ...job, ...patch }, 22), /conflicts/);
  }
  assert.equal(issue(db, "k", job, 23), 1);
  assert.equal(issue(db, "k", job, 24), 2);
});

test("the driver rejects unrecognized scenarios before starting a child", () => {
  assert.throws(() => replay("typo", 23, "guard"), /Unknown/);
  assert.throws(() => replay("inside", 23, "typo"), /Unknown/);
});
