import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

export const cuts = ["before", "inside", "committed", "saved"];
export const policies = ["delivery", "refund", "guard"];
export const hours = [23, 24];
const worker = fileURLToPath(new URL("./worker.mjs", import.meta.url));
const report = new URL("./demo.html", import.meta.url);

function deliver(cwd, policy, hour, cut) {
  const child = spawnSync(process.execPath, [worker, policy, String(hour), cut], {
    cwd, timeout: 10000, encoding: "utf8", env: { REPLAY_WORKSPACE: realpathSync(cwd) },
  });
  if (child.error) throw child.error;
  const expected = cut === "none" ? child.status === 0 : child.signal === "SIGKILL";
  if (!expected) throw new Error(`Unexpected worker exit: ${child.status} / ${child.signal} ${child.stderr}`);
}

function observe(dir) {
  // The experiment can inspect both files. The worker cannot use this
  // privileged view to decide whether to retry.
  const local = new DatabaseSync(join(dir, "worker.sqlite"));
  const remote = new DatabaseSync(join(dir, "provider.sqlite"));
  try {
    const { state, receipt } = local.prepare("SELECT state, receipt FROM job").get();
    const { count, cents } = remote.prepare(`
      SELECT count(*) AS count, COALESCE(sum(cents), 0) AS cents FROM receipts
    `).get();
    return { state, receipt, count, cents };
  } finally {
    remote.close();
    local.close();
  }
}

export function replay(cut, hour, policy) {
  if (!cuts.includes(cut) || !hours.includes(hour) || !policies.includes(policy)) {
    throw new Error("Unknown crash schedule or recovery policy");
  }
  const dir = mkdtempSync(join(tmpdir(), "refund-replay-"));
  try {
    const local = new DatabaseSync(join(dir, "worker.sqlite"));
    try {
      local.exec(`
        CREATE TABLE job (
          id INTEGER PRIMARY KEY, tenant TEXT, refund TEXT, invoice TEXT, cents INTEGER,
          state TEXT, started INTEGER, attempts INTEGER, receipt INTEGER
        );
        INSERT INTO job VALUES (1, 'shop-a', 'refund-7', 'invoice-4', 2500, 'new', NULL, 0, NULL);
      `);
    } finally {
      local.close();
    }
    deliver(dir, policy, 0, cut);
    const first = observe(dir);
    deliver(dir, policy, hour, "none");
    return { cut, hour, policy, first, final: observe(dir) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function sweep() {
  return cuts.flatMap(cut => hours.flatMap(hour => policies.map(policy => replay(cut, hour, policy))));
}

export function recorded(html = readFileSync(report, "utf8")) {
  const block = html.match(/<script id="runs" type="application\/json">([\s\S]*?)<\/script>/);
  if (!block) throw new Error("Missing data block in demo.html");
  return JSON.parse(block[1]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.length === 3) {
    console.log(JSON.stringify(replay(args[0], Number(args[1]), args[2]), null, 2));
  } else if (args.length === 0 || (args.length === 1 && args[0] === "--record")) {
    const runs = sweep();
    console.table(runs.map(({ cut, hour, policy, first, final }) => ({
      cut, hour, policy, beforeRestart: first.count, afterRestart: final.count,
      refundedCents: final.cents, worker: final.state,
    })));
    if (args[0] === "--record") {
      const html = readFileSync(report, "utf8");
      recorded(html);
      const data = "[\n" + runs.map(row => JSON.stringify(row)).join(",\n") + "\n]";
      writeFileSync(report, html.replace(/(<script id="runs" type="application\/json">)[\s\S]*?(<\/script>)/, "$1" + data + "$2"));
    }
  } else {
    throw new Error("Usage: node replay.mjs [--record | committed 23 guard]");
  }
}
