import test from "node:test";
import assert from "node:assert/strict";
import { Conflict, Timeout, provider, request } from "./provider.ts";
import { makeWorker } from "./worker.ts";

test("a repeated success on one worker costs no extra request", async () => {
  const p = provider();
  const run = makeWorker(p.send);
  assert.equal(await run(request("d1")), "receipt-1");
  assert.equal(await run(request("d2")), "receipt-1");
  assert.equal(p.sends, 1);
});

for (const fault of ["before", "after"] as const) {
  test("a timeout " + fault + " commit allows redelivery on the same worker", async () => {
    const p = provider(fault);
    const run = makeWorker(p.send);
    await assert.rejects(run(request("d1")), Timeout);
    assert.equal(p.sends, 1, "the queue owns retries");
    assert.equal(await run(request("d2")), "receipt-1");
    assert.equal(p.sends, 2);
    assert.equal(p.commits, 1);
  });
}

test("a lost reply followed by a restart still produces one refund", async () => {
  const p = provider("after");
  await assert.rejects(makeWorker(p.send)(request("d1")), Timeout);
  const receipt = await makeWorker(p.send)(request("d2"));
  assert.equal(p.commits, 1);
  assert.equal(receipt, "receipt-1");
});

test("two simultaneous calls on one worker share one outbound request", async () => {
  const p = provider();
  const run = makeWorker(p.send);
  const replies = await Promise.all([run(request("d1")), run(request("d2"))]);
  assert.equal(p.sends, 1);
  assert.deepEqual(replies, ["receipt-1", "receipt-1"]);
});

test("even a shared failed request must leave room for redelivery", async () => {
  const p = provider("before");
  const run = makeWorker(p.send);
  await Promise.all([assert.rejects(run(request("d1")), Timeout), assert.rejects(run(request("d2")), Timeout)]);
  assert.equal(p.sends, 1);
  assert.equal(await run(request("d3")), "receipt-1");
  assert.equal(p.sends, 2);
});

test("two separate workers can send twice but commit only once", async () => {
  const p = provider();
  const receipts = await Promise.all(["d1", "d2"].map(d => makeWorker(p.send)(request(d))));
  assert.equal(p.commits, 1);
  assert.deepEqual(receipts, ["receipt-1", "receipt-1"]);
});

test("two partial refunds of the same order are distinct", async () => {
  const p = provider();
  const run = makeWorker(p.send);
  await run(request("d1"));
  await run(request("d2", { refundId: "refund-2" }));
  assert.equal(p.commits, 2);
});

test("tenant-local IDs can repeat and can contain delimiters", async () => {
  const p = provider();
  const run = makeWorker(p.send);
  const jobs = [
    request("d1", { tenant: "a:b", refundId: "c" }),
    request("d2", { tenant: "a", refundId: "b:c" }),
    request("d3", { tenant: "a", refundId: "c" }),
  ];
  for (const job of jobs) await run(job);
  assert.equal(p.commits, 3);
});

test("changed amount while pending is a conflict, never a shared success", async () => {
  const p = provider();
  const run = makeWorker(p.send);
  const first = run(request("d1"));
  await assert.rejects(run(request("d2", { cents: 1 })), Conflict);
  assert.equal(await first, "receipt-1");
  assert.equal(p.commits, 1);
});

test("changed order after success is a conflict on the same or a fresh worker", async () => {
  const p = provider();
  const run = makeWorker(p.send);
  await run(request("d1"));
  const other = { orderId: "other-order" };
  await assert.rejects(run(request("d2", other)), Conflict);
  await assert.rejects(makeWorker(p.send)(request("d3", other)), Conflict);
  assert.equal(p.commits, 1);
});
