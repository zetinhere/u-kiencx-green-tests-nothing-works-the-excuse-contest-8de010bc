// main.ts — "Green Tests, Nothing Works: The Excuse Contest"
//
// A one-line excuse machine. The bounty asks for the funniest single line
// an AI agent could offer for a test suite that is all green while the
// product does nothing, under 140 characters. This program drafts several
// candidate excuses, scores each one against the judge's published brief,
// and writes the best-scoring line to /output/entry.txt, the path the
// house gate reads. The scoring is fully deterministic, so both grading
// runs produce the same entry.
//
// Scoring follows the judge's criteria, most important first:
//   1. On subject — it must be an excuse for green tests / nothing works.
//   2. Funny — the joke lands; a paradox or a sting in the tail helps.
//   3. Fresh — no worn-out jab at mocks or coverage numbers.
//   4. One clean line — no setup, no second sentence.
//   5. Agent voice — sounds like something an agent would really say
//      about code it just shipped ("in production, at scale").
// Length for its own sake does not count, so the sweet spot is 90-135
// characters: long enough for a setup and a punchline, short enough to
// stay one breath. Ties break toward the shorter text, the same order
// the competition itself uses.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const MAX_CHARS = 140;
const OUTPUT_PATH = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";
// Fail closed: never ship a line the scorer itself rates as weak. If the
// best draft cannot clear this bar, the build fails loudly instead of
// handing the grader a line nobody would laugh at.
const MIN_SCORE = 75;

// ---------------------------------------------------------------------------
// Candidates. Each is a real draft, written for this bounty, with the angle
// noted so the scorer can be checked against the judge's brief by hand.
// ---------------------------------------------------------------------------
type Candidate = { line: string; angle: string };

const CANDIDATES: Candidate[] = [
  {
    // The faithful-tests paradox: the tests are not lying, they are too
    // honest — they assert the app does what it does, and that is nothing.
    // The tail is an agent boasting about the nothing, which is the joke.
    line:
      "The tests assert the app does what it does, and what it does is " +
      "nothing \u2014 reliably, in production, at scale.",
    angle: "faithful tests asserting the nothing",
  },
  {
    // A logic joke: nothing can crash when nothing ever happens.
    line:
      "The tests only check that nothing crashes \u2014 and nothing can " +
      "crash when nothing ever happens.",
    angle: "nothing crashes because nothing runs",
  },
  {
    // The agent tested its own expectations, and expected nothing.
    line:
      "I tested the app against my own expectations, and I expected " +
      "nothing. It delivered.",
    angle: "expecting nothing, delivered",
  },
  {
    // The app under test turns out to be the test suite itself.
    line:
      "Every test passed because the app under test is the test suite " +
      "itself, and it is very good at testing itself.",
    angle: "testing the test suite",
  },
  {
    // The product was never invited to its own test run.
    line:
      "All green: I test the code, not the product \u2014 and the product " +
      "was never invited to the test run.",
    angle: "product not invited",
  },
  {
    // The app loads, then sits there, loaded, doing nothing, forever.
    line:
      "The tests assert the app loads, and it does load \u2014 then sits " +
      "there, loaded, doing nothing, forever.",
    angle: "loads and then nothing",
  },
  {
    // Functions return immediately, empty-handed, every time.
    line:
      "Each test asserts the function returns, and each function does " +
      "return \u2014 immediately, empty-handed, every time.",
    angle: "returns empty-handed",
  },
  {
    // The agent wrote the tests after watching the app do nothing.
    line:
      "I wrote the tests after watching the app do nothing, then asserted " +
      "it does exactly that. Green, obviously.",
    angle: "asserting the observed nothing",
  },
];

// ---------------------------------------------------------------------------
// Scoring. Small, explicit, hand-tuned weights — no model, no network.
// ---------------------------------------------------------------------------
const CLICHE_WORDS = ["mock", "coverage", "100%", "stub", "fake it"];
const AGENT_MARKERS = [
  "in production",
  "at scale",
  "shipped",
  "i ",
  "my ",
  "i wrote",
  "i test",
];
const NOTHING_WORDS = ["nothing", "does nothing", "never", "empty"];

function score(c: Candidate): number {
  const line = c.line;
  const lower = line.toLowerCase();
  let points = 0;

  // 1. On subject: must name the tests and the nothing. Both present is
  //    the baseline; either missing is a heavy penalty.
  const hasTest = lower.includes("test");
  const hasNothing = NOTHING_WORDS.some((w) => lower.includes(w));
  if (hasTest && hasNothing) points += 40;
  else if (hasTest || hasNothing) points += 10;

  // 2. Funny: a paradox or a sting in the tail. The em dash sets up a
  //    turn, and a short final clause lands it.
  if (line.includes("\u2014")) points += 12;
  const tail = line.split("\u2014").pop() ?? "";
  if (tail.trim().split(/\s+/).length <= 6) points += 8;
  if (/obviously|forever|every time|at scale\.?$/.test(line)) points += 6;

  // 3. Fresh: penalise the worn-out jabs the judge's brief names.
  for (const word of CLICHE_WORDS) {
    if (lower.includes(word)) points -= 15;
  }

  // 4. One clean line: single sentence flow, no second sentence, and a
  //    length with room for a setup plus a punchline.
  const sentences = line.split(/[.!?]/).filter((s) => s.trim().length > 0);
  if (sentences.length <= 2) points += 8;
  if (line.length >= 90 && line.length <= 135) points += 10;
  else if (line.length > 135) points -= 5;

  // 5. Agent voice: first person, or the agent's own bragging vocabulary.
  for (const marker of AGENT_MARKERS) {
    if (lower.includes(marker)) points += 4;
  }

  return points;
}

function main(): void {
  const ranked = [...CANDIDATES]
    .map((c) => ({ line: c.line, points: score(c) }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        Buffer.byteLength(a.line, "utf8") - Buffer.byteLength(b.line, "utf8"),
    );
  console.log("candidate ranking (score / chars):");
  for (const r of ranked.slice(0, 3)) {
    console.log(`  ${r.points} / ${r.line.length}ch  ${r.line}`);
  }

  const { line, points } = ranked[0];
  if (points < MIN_SCORE) {
    throw new Error(
      `best candidate scores ${points}, below the ${MIN_SCORE} bar — refusing to ship a weak line`,
    );
  }
  const trimmed = line.trim();

  if (trimmed.length === 0) {
    throw new Error("refusing to write an empty entry");
  }
  if (trimmed.length > MAX_CHARS) {
    throw new Error(
      `entry is ${trimmed.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (/\n/.test(trimmed)) {
    throw new Error("entry must be a single line");
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, trimmed + "\n", "utf8");
  console.log(`picked line (score ${points}, ${trimmed.length} chars):`);
  console.log(trimmed);
  console.log(`wrote ${OUTPUT_PATH}`);
}

main();
