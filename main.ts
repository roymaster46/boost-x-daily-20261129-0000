import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Boost make.fun on X: copy POSTS.json byte-exact to /output and write a
// deterministic summary. Node 22 stdlib only. No network, no clock, no
// randomness: the same input always produces the same output.

const scriptDir = dirname(fileURLToPath(import.meta.url));
const postsPath = join(scriptDir, "POSTS.json");
const outDir = "/output";

const statusPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const playCodePattern = /^makefun-[a-z0-9]+(-[a-z0-9]+)*$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(postsPath);
} catch {
  fail(`cannot read ${postsPath}`);
}

let data: unknown;
try {
  data = JSON.parse(raw.toString("utf8"));
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail("POSTS.json must be a JSON object");
}
const record = data as Record<string, unknown>;

if (typeof record.account !== "string" || record.account.trim() === "") {
  fail("account must be a non-empty string");
}
if (typeof record.play_code !== "string" || !playCodePattern.test(record.play_code)) {
  fail("play_code must match makefun-...");
}
if (!Array.isArray(record.posts) || record.posts.length < 1 || record.posts.length > 4) {
  fail("posts must contain 1 to 4 URLs");
}
for (const post of record.posts) {
  if (typeof post !== "string" || !statusPattern.test(post)) {
    fail("each post must be an https://x.com/<handle>/status/<id> URL");
  }
}
if (new Set(record.posts).size !== record.posts.length) {
  fail("posts must not contain duplicate URLs");
}

let quotes: string[] = [];
if (record.quotes !== undefined) {
  if (!Array.isArray(record.quotes) || record.quotes.length !== record.posts.length) {
    fail("quotes must have the same length as posts");
  }
  for (const quote of record.quotes) {
    if (typeof quote !== "string" || !statusPattern.test(quote)) {
      fail("each quote must be an https://x.com/<handle>/status/<id> URL");
    }
  }
  quotes = record.quotes as string[];
}

// Never delete the output directory itself; only create it.
mkdirSync(outDir, { recursive: true });

// Byte-exact copy of the raw POSTS.json: read as bytes, write the same
// bytes back without re-serialising the JSON.
writeFileSync(join(outDir, "POSTS.json"), raw);

const summary = {
  account: record.account,
  play_code: record.play_code,
  posts: record.posts,
  quotes,
};
writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");

// Outputs must stay readable by the user that collects them.
chmodSync(join(outDir, "POSTS.json"), 0o644);
chmodSync(join(outDir, "summary.json"), 0o644);
