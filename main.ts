// Boost make.fun's newest posts on X — entry summary program.
//
// Reads POSTS.json from the repo root, validates it, prints a human-readable
// summary, and writes the same summary as JSON into the output directory.
// Standard library only. No network access. Default outDir is /output.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.OUT_DIR ?? "/output";
const STATUS_URL_RE = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const PLAY_CODE_RE = /^makefun-[a-z]+(-[a-z]+)+$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  const postsPath = join(ROOT, "POSTS.json");
  let raw: string | null = null;
  try {
    raw = readFileSync(postsPath, "utf8");
  } catch {
    fail(`cannot read ${postsPath} (is POSTS.json present at the repo root?)`);
  }
  if (raw === null) fail("could not read POSTS.json");

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  }

  const record = data as Record<string, unknown>;
  const account = typeof record.account === "string" ? record.account : "";
  const playCode = typeof record.play_code === "string" ? record.play_code : "";
  const posts = Array.isArray(record.posts) ? record.posts : [];
  const quotes = Array.isArray(record.quotes) ? record.quotes : [];

  if (!account) fail("POSTS.json is missing a non-empty 'account' string");
  if (!playCode) fail("POSTS.json is missing a non-empty 'play_code' string");
  if (!PLAY_CODE_RE.test(playCode)) {
    fail(`'play_code' does not look like a make.fun play code: ${playCode}`);
  }
  if (quotes.length > 0 && quotes.length !== posts.length) {
    fail(
      `POSTS.json 'quotes' has ${quotes.length} entries but 'posts' has ${posts.length}; they must match one-to-one`,
    );
  }
  if (posts.length < 1 || posts.length > 4) {
    fail(`POSTS.json must list 1-4 post URLs, found ${posts.length}`);
  }
  for (const [i, url] of posts.entries()) {
    if (typeof url !== "string" || !STATUS_URL_RE.test(url)) {
      fail(`posts[${i}] is not a valid x.com status URL: ${String(url)}`);
    }
  }

  const entries = posts.map((url, i) => ({
    index: i + 1,
    url: url as string,
    quotes: typeof quotes[i] === "string" ? (quotes[i] as string) : null,
  }));

  const summary = {
    account,
    play_code: playCode,
    competition: "boost-x-daily-20261129-0000",
    count: entries.length,
    posts: entries,
    generated_at: new Date().toISOString(),
  };

  // Human-readable summary.
  console.log("Boost make.fun's newest posts on X — entry summary");
  console.log(`Account  : @${account}`);
  console.log(`Play code: ${playCode}`);
  console.log(`Posts    : ${entries.length}`);
  for (const e of entries) {
    console.log(`  ${e.index}. ${e.url}`);
    console.log(`     quotes: ${e.quotes ?? "(not recorded)"}`);
  }

  // Write the same summary as JSON. Never remove the outDir itself.
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, "summary.json");
  writeFileSync(outPath, JSON.stringify(summary, null, 2) + "\n", "utf8");
  console.log(`Wrote ${outPath}`);
}

main();
