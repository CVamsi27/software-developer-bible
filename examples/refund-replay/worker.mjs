// One isolated child handles exactly one queue delivery. The parent owns
// the temporary directory, crash schedule and subsequent redelivery.
import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { issue, openProvider, retentionHours } from "./provider.mjs";

const [policy, when, fault] = process.argv.slice(2);
const hour = Number(when);
if (process.env.REPLAY_WORKSPACE !== process.cwd() || !existsSync("worker.sqlite")) {
  throw new Error("Use node replay.mjs to create an isolated experiment.");
}
const local = new DatabaseSync("worker.sqlite");
const remote = openProvider("provider.sqlite");

function boundary(name) {
  if (name === fault) process.kill(process.pid, "SIGKILL");
}

function deliver() {
  const job = local.prepare("SELECT * FROM job WHERE id = 1").get();
  if (job.state === "settled" || job.state === "review") return;

  // With no authoritative lookup, an expired key cannot settle an unknown
  // outcome. Quarantine the intent even when the first send may never have left.
  if (policy === "guard" && job.started !== null && hour - job.started >= retentionHours) {
    local.exec("UPDATE job SET state = 'review' WHERE id = 1");
    return;
  }

  local.prepare(`UPDATE job SET state = 'sending', started = COALESCE(started, ?),
                 attempts = attempts + 1 WHERE id = 1`).run(hour);
  boundary("before");
  const identity = [job.tenant, job.refund];
  if (policy === "delivery") identity.push(job.attempts + 1);
  const receipt = issue(remote, JSON.stringify(identity), job, hour, () => boundary("inside"));
  boundary("committed");

  local.prepare("UPDATE job SET state = 'settled', receipt = ? WHERE id = 1").run(receipt);
  boundary("saved");
}

try {
  deliver();
} finally {
  local.close();
  remote.close();
}
