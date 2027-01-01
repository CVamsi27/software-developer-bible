// Optional loopback lab. Serve only these fixtures, with no package install.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/desk.mjs", ["desk.mjs", "text/javascript"]],
  ["/sat.json", ["sat.json", "application/json"]],
  ["/sun.json", ["sun.json", "application/json"]],
]);

export function createLab(log = console.log) {
  return createServer((request, response) => {
    const { method, url } = request;
    const path = url.split("?")[0];
    response.on("finish", () => log(`${method} ${url} ${response.statusCode}`));
    if (method !== "GET" && method !== "HEAD") {
      return response.writeHead(405, { Allow: "GET, HEAD" }).end();
    }
    if (path === "/today") {
      return response.writeHead(302, { Location: "/?day=sat#times" }).end();
    }
    if (!files.has(path)) return response.writeHead(404).end();
    const [name, type] = files.get(path);
    let body;
    try {
      body = readFileSync(new URL(name, import.meta.url));
    } catch {
      return response.writeHead(500).end();
    }
    const tag = '"' + createHash("sha256").update(body).digest("hex") + '"';
    response.setHeader("ETag", tag);
    response.setHeader("Cache-Control", "no-cache");
    // These fixtures emit simple hex tags. Compare the validator on a read.
    const tags = request.headers["if-none-match"]?.split(",") ?? [];
    if (tags.some(t => t.trim() === "*" || t.trim().replace(/^W\//, "") === tag)) {
      return response.writeHead(304).end();
    }
    response.writeHead(200, {
      "Content-Type": type + "; charset=utf-8",
      "Content-Length": body.length,
    });
    response.end(method === "HEAD" ? undefined : body);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createLab();
  server.listen(0, "127.0.0.1", () => {
    console.log(`Open http://127.0.0.1:${server.address().port}/today`);
  });
}
