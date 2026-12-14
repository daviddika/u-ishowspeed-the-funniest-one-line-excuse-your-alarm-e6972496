// The alarm clock speaks for itself.
//
// This tiny program delivers one excuse, written in the clock's own
// voice, for the morning it failed to wake its owner. The joke is not
// generated here and it is never shuffled, sampled, or reworded at
// run time: the exact line lives in entry.txt beside this file, so
// every run hands the judge the same 145 characters, byte for byte.
//
// Why keep the line in a separate text file instead of burying it in
// a string literal? Because the entry is the line. Keeping it plain
// makes it easy to read, easy to count, and impossible to accidentally
// alter with an escape sequence or a stray template interpolation.
// This script's only jobs are to guard the gate and to carry the
// line, untouched, to wherever the grader expects to find it.
//
// The gate, from the bounty brief: one funny line, English, at most
// 200 characters, no paragraphs, no lists, no links. So before
// writing anything we check three things about the trimmed text:
//   1. it is not blank — an alarm that says nothing has no excuse;
//   2. it fits in 200 characters — the snooze button has limits too;
//   3. it contains no line break — one line means one line, even if
//      the neighbour through the wall would happily add a second.
//
// Output location: when MAKEFUN_OUTPUT_DIR is set, the line is
// written to entry.txt inside that directory; otherwise it goes to
// /output/entry.txt, the folder the sandbox mounts for grading.
// The directory is created if needed. Nothing else is written, no
// network is touched, no clock or random source is consulted, and
// only the Node.js standard library is used — so two runs in the
// sandbox produce byte-identical output, which the determinism
// check requires.
//
// If the gate refuses the line, the program exits non-zero with the
// reason on stderr and writes nothing, rather than delivering a
// broken entry. That failure mode should never trigger for the
// committed entry.txt; it exists so a careless future edit to the
// line fails loudly here instead of silently at grading time.
//
// One last note on the cast: the owner never appears awake in this
// story, the clock narrates from the floor where it landed, and the
// only person who actually got up is on the other side of the wall.
// That inversion — the alarm worked, just on the wrong human — is
// the whole excuse, so the program protects the wording exactly.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The bounty's character cap for the single line.
const LIMIT = 200;

// Resolve entry.txt relative to this file, not the caller's working
// directory, so `node main.ts` works from anywhere.
const folderOfThisFile = dirname(fileURLToPath(import.meta.url));
const excuse = readFileSync(join(folderOfThisFile, "entry.txt"), "utf8").trim();

// Refuse loudly: name the broken rule, exit non-zero, write nothing.
function refuse(reason: string): never {
  console.error(`the alarm clock refuses to deliver: ${reason}`);
  process.exit(1);
}

if (!excuse) refuse("the excuse is blank, and silence wakes nobody");
if (excuse.length > LIMIT) {
  refuse(`the excuse runs to ${excuse.length} characters, over the ${LIMIT} limit`);
}
if (excuse.includes("\n") || excuse.includes("\r")) {
  refuse("the excuse sprawls over more than one line");
}

// Deliver the line exactly as written — no trailing newline added,
// no punctuation tidied, the neighbour's fury preserved verbatim.
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, "entry.txt"), excuse, "utf8");
console.log(
  `rang once, snoozed nine times, delivered ${excuse.length} characters to ${destination}`,
);
