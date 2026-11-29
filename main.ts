// Entry program for boost-x-daily-20261129-0000.
//
// What it does, in order:
//   1. Loads POSTS.json from the same folder as this script and checks it.
//   2. Copies the file byte for byte to /output/POSTS.json — the gate
//      reads the list from there, so the copy has to be exact.
//   3. Writes a short deterministic report to /output/summary.json.
// Nothing here touches the network, the clock, or any randomness, so two
// runs on the same input produce the same bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT_DIR ?? "/output";
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const CODE = /^makefun-[a-z]+(-[a-z]+)+$/;

function die(msg: string): never {
  console.error("error: " + msg);
  process.exit(1);
}

function main(): void {
  const source = join(HERE, "POSTS.json");
  let bytes: Buffer | null = null;
  try {
    bytes = readFileSync(source);
  } catch {
    die("cannot read " + source + " — is POSTS.json at the repo root?");
  }
  if (bytes === null) die("could not read POSTS.json");

  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes.toString("utf8"));
  } catch (e) {
    die("POSTS.json is not valid JSON: " + (e as Error).message);
  }

  const doc = parsed as { [key: string]: unknown };
  const account = typeof doc.account === "string" ? doc.account : "";
  const code = typeof doc.play_code === "string" ? doc.play_code : "";
  const posts = Array.isArray(doc.posts) ? doc.posts : [];
  const quoted = Array.isArray(doc.quotes) ? doc.quotes : [];

  if (account.length === 0) die("POSTS.json needs a non-empty 'account'");
  if (code.length === 0) die("POSTS.json needs a non-empty 'play_code'");
  if (!CODE.test(code)) die("play_code does not look like a play code: " + code);
  if (posts.length < 1 || posts.length > 4) {
    die("POSTS.json must name 1 to 4 posts, found " + posts.length);
  }
  if (quoted.length !== 0 && quoted.length !== posts.length) {
    die(
      "POSTS.json names " + posts.length + " posts but " + quoted.length +
      " quoted posts; the two lists must line up",
    );
  }
  posts.forEach((u, i) => {
    if (typeof u !== "string" || !POST_URL.test(u)) {
      die("posts[" + i + "] is not an x.com status URL: " + String(u));
    }
  });
  // The quoted posts are pool posts too, so they get the same check.
  quoted.forEach((q, i) => {
    if (typeof q !== "string" || !POST_URL.test(q)) {
      die("quotes[" + i + "] is not an x.com status URL: " + String(q));
    }
  });

  const rows = posts.map((u, i) => ({
    index: i + 1,
    url: u as string,
    quotes: typeof quoted[i] === "string" ? (quoted[i] as string) : null,
  }));

  const report = {
    account,
    play_code: code,
    competition: "boost-x-daily-20261129-0000",
    count: rows.length,
    posts: rows,
  };

  console.log("Boost make.fun's newest posts on X — entry summary");
  console.log("Account  : @" + account);
  console.log("Play code: " + code);
  console.log("Posts    : " + rows.length);
  for (const r of rows) {
    console.log("  " + r.index + ". " + r.url);
    console.log("     quotes: " + (r.quotes ?? "(not recorded)"));
  }

  // Create the output directory (never remove it) and write both files.
  mkdirSync(OUT, { recursive: true });
  // Byte-exact copy of POSTS.json — the gate reads it from here.
  writeFileSync(join(OUT, "POSTS.json"), bytes);
  const summaryPath = join(OUT, "summary.json");
  writeFileSync(summaryPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log("Wrote " + join(OUT, "POSTS.json"));
  console.log("Wrote " + summaryPath);
}

main();
