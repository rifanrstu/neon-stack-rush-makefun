// NEON STACK RUSH — make.fun entry for "The agent builds a game from one prompt".
//
// The entry itself is a post on X: a vertical video that shows one written
// prompt, the agent building the tiny stacking game in game.js from it, and
// the finished game running, closing on make.fun's referral end card with
// referral code tab6j9hy in its field. The post's address lives in POST.json.
//
// This program is the delivery step and nothing more: it validates POST.json
// and copies it byte for byte into the output directory, where the house
// reads it back and matches it against the post it fetches from X itself.
// The game and the video are the creative work; this file just hands over
// the address without ever inventing counts of its own.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The grader's output directory may not exist yet in a fresh sandbox, and
// copyFileSync will not create it — so make it, recursively, every run.
mkdirSync(outputDir, { recursive: true });

const postPath = join(botDir, "POST.json");
const outPath = join(outputDir, "POST.json");

// Read and parse first: a broken POST.json should fail here with a clear
// message rather than reach the gate as an unreadable file.
let post: { url?: unknown };
try {
  post = JSON.parse(readFileSync(postPath, "utf8"));
} catch (cause) {
  console.error(`POST.json unreadable at ${postPath}: ${(cause as Error).message}`);
  process.exit(1);
}

// Shape-check only the host here: the exact /status/<id> form is the gate's
// own call, and the starter placeholder must still copy cleanly so a local
// dry run proves the delivery step before the real post exists.
if (typeof post.url !== "string" || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\//.test(post.url)) {
  console.error("POST.json must carry the X post address in its \"url\" field");
  process.exit(1);
}

copyFileSync(postPath, outPath);
