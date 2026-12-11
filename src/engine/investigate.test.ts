import { test } from "node:test";
import assert from "node:assert/strict";
import { createWorld } from "./world.ts";
import { step } from "./step.ts";
import { investigate } from "./investigate.ts";

const warm = (seed: number, mode?: "drop" | "redirect" | "tamper") => {
  const w = createWorld({ seed, traitorMode: mode });
  for (let i = 0; i < 600; i++) step(w);
  return w;
};

test("loyal neighbours of the traitor mostly name it", () => {
  let named = 0;
  let asked = 0;
  for (const seed of [1, 2, 3, 4, 5]) {
    for (const mode of ["drop", "redirect", "tamper"] as const) {
      const w = warm(seed, mode);
      for (const n of w.neighbors[w.traitor.id]) {
        const clue = investigate(w, "suspect", n);
        asked++;
        if (clue.kind === "suspect" && clue.named === w.traitor.id) named++;
      }
    }
  }
  console.log(`neighbours named the traitor ${named}/${asked}`);
  assert.ok(named / asked > 0.6);
});

test("a marked envoy through a busy holdfast is launched and resolves", () => {
  const w = warm(9);
  const clue = investigate(w, "trace", w.traitor.id);
  assert.equal(clue.kind, "trace");
  if (clue.kind !== "trace" || !clue.packet) return assert.fail("no road through the traitor");
  assert.ok(clue.packet.expected.includes(w.traitor.id));
  for (let i = 0; i < 80 && clue.packet.status === "moving"; i++) step(w);
  assert.notEqual(clue.packet.status, "moving");
});

test("the traitor always accuses someone", () => {
  const w = warm(4);
  const clue = investigate(w, "suspect", w.traitor.id);
  assert.ok(clue.kind === "suspect" && clue.named !== null);
});
