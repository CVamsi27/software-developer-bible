import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";

const env = { ...process.env };
delete env.NODE_TEST_CONTEXT;

function run(...args: string[]) {
  return spawnSync(process.execPath, args, { env, encoding: "utf8", timeout: 15000 });
}

test("RetryLab starts with 3 passing and 8 failing learner checks", () => {
  const result = run("--test", "--test-reporter=tap", "lab/retrylab/lab.test.ts");
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^# tests 11$/m);
  assert.match(result.stdout, /^# pass 3$/m);
  assert.match(result.stdout, /^# fail 8$/m);
});

test("RetryLab demo exposes the duplicate refund after the reply is lost", () => {
  const result = run("lab/retrylab/demo.ts");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1 refund requested \| 2 sends \| 1 committed/);
  assert.match(result.stdout, /1 refund requested \| 2 sends \| 2 committed/);
});
