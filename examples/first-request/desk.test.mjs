import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { loadDay, openTimes, trace } from "./desk.mjs";
import { createLab } from "./server.mjs";

async function lab(t) {
  const log = [];
  const server = createLab(line => log.push(line));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  return { base: new URL(`http://127.0.0.1:${server.address().port}/`), log };
}

test("the document request carries the query, not the fragment", async t => {
  const { base, log } = await lab(t);
  const url = new URL("?day=sun#times", base);
  assert.deepEqual(trace(url), { target: "/?day=sun", fragment: "#times", day: "sun" });
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /id="times"/);
  assert.deepEqual(log, ["GET /?day=sun 200"]);
  assert.equal(trace(base).day, "sat");
  assert.throws(() => trace(new URL("?day=unknown", base)), /Choose/);
});

test("the schedule is a second request with different data for each day", async t => {
  const { base, log } = await lab(t);
  for (const [day, expected] of [["sat", ["09:00", "11:00"]], ["sun", ["10:00"]]]) {
    const rows = await loadDay(new URL("?day=" + day, base));
    assert.deepEqual(openTimes(rows), expected);
    assert.equal(rows.length, 3);
  }
  assert.deepEqual(log, ["GET /sat.json 200", "GET /sun.json 200"]);
});

test("an empty result differs from a missing or malformed schedule", async () => {
  const url = new URL("https://example.test/?day=sat");
  const closed = [{ time: "09:00", open: false }];
  assert.deepEqual(openTimes(closed), []);
  await assert.rejects(loadDay(url, async () => new Response(null, { status: 404 })), /404/);
  await assert.rejects(loadDay(url, async () => Response.json([{ time: "09:00", open: "false" }])), /Invalid/);
  await assert.rejects(loadDay(url, async () => Response.json(null)), /Invalid/);
});

test("the redirect and conditional request have distinct outcomes", async t => {
  const { base } = await lab(t);
  const redirect = await fetch(new URL("today", base), { redirect: "manual" });
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get("location"), "/?day=sat#times");
  const url = new URL("sat.json", base);
  const first = await fetch(url);
  const etag = first.headers.get("etag");
  assert.ok(etag);
  const headers = { "If-None-Match": etag };
  const repeated = await fetch(url, { headers });
  assert.equal(repeated.status, 304);
  assert.equal(await repeated.text(), "");
  assert.equal((await fetch(new URL("sun.json", base), { headers })).status, 200);
  assert.equal((await fetch(new URL("missing.json", base))).status, 404);
  assert.equal((await fetch(url, { method: "POST" })).status, 405);
});
