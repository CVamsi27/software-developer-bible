// Use the same jsdom install as the study reader. The learner needs only Node.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const directory = path.join(__dirname, "../examples/first-request");
const html = fs.readFileSync(path.join(directory, "index.html"), "utf8");

async function visit(t, suffix, response) {
  const { mountStudio } = await import("../examples/first-request/desk.mjs");
  const url = "https://study.example/course/examples/first-request/" + suffix;
  const { window } = new JSDOM(html, { url });
  t.after(() => window.close());
  const requests = [];
  await mountStudio(window, async target => {
    requests.push(target.href);
    return response;
  });
  return { window, requests, byId: id => window.document.getElementById(id) };
}

test("the native form selects a day, then the checkbox and fragment use the loaded document", async t => {
  const rows = JSON.parse(fs.readFileSync(path.join(directory, "sun.json"), "utf8"));
  const { window, requests, byId } = await visit(t, "index.html?day=sun", Response.json(rows));
  const form = window.document.querySelector("form");
  assert.equal(form.method, "get");
  assert.equal(form.getAttribute("action"), "#times");
  assert.equal(new window.FormData(form).get("day"), "sun");
  assert.equal(byId("target").textContent, "/course/examples/first-request/index.html?day=sun");
  assert.equal(byId("slots").childElementCount, 3);
  byId("filter").click();
  assert.equal(byId("slots").childElementCount, 1);
  assert.equal(byId("slots").querySelector("time").textContent, "10:00");
  assert.equal(byId("status").textContent, "1 open · 1 shown");
  byId("filter").click();
  assert.equal(byId("slots").childElementCount, 3);
  const changed = new Promise(resolve => window.addEventListener("hashchange", resolve, { once: true }));
  window.location.hash = "times";
  await changed;
  assert.equal(byId("fragment").textContent, "#times");
  assert.deepEqual(requests, ["https://study.example/course/examples/first-request/sun.json"]);
});

test("a successful empty day stays distinct from an unreadable schedule", async t => {
  for (const [reply, expected, disabled] of [
    [Response.json([]), /0 open · 0 shown/, false],
    [Response.json([{ time: "10:00", open: "false" }]), /Invalid schedule/, true],
    [new Response(null, { status: 500 }), /HTTP 500/, true],
  ]) {
    const { byId } = await visit(t, "", reply);
    assert.equal(byId("day").value, "sat");
    assert.equal(byId("slots").childElementCount, 0);
    assert.match(byId("status").textContent, expected);
    assert.equal(byId("filter").disabled, disabled);
  }
});
