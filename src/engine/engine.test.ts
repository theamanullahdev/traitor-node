import { test } from "node:test";
import assert from "node:assert/strict";
import { createWorld, MODES } from "./world.ts";
import { step } from "./step.ts";
import { rankSuspects } from "./evidence.ts";
import { expectedPath } from "./routing.ts";

const run = (w: ReturnType<typeof createWorld>, ticks: number) => {
  for (let i = 0; i < ticks; i++) step(w);
};

test("same seed gives the same realm and traitor", () => {
  const a = createWorld({ seed: 42 });
  const b = createWorld({ seed: 42 });
  assert.equal(a.traitor.id, b.traitor.id);
  assert.deepEqual(a.links, b.links);
});

test("every router can reach every other router", () => {
  const w = createWorld({ seed: 3 });
  for (const s of w.routers) for (const d of w.routers) {
    if (s.id === d.id) continue;
    assert.equal(expectedPath(w.nextHop, s.id, d.id).at(-1), d.id);
  }
});

test("packets are conserved", () => {
  const w = createWorld({ seed: 11 });
  run(w, 600);
  const { sent, delivered, dropped, expired } = w.stats;
  assert.equal(sent, delivered + dropped + expired + w.packets.length);
});

for (const mode of MODES) {
  test(`traitor in ${mode} mode is catchable from evidence`, () => {
    let topOne = 0;
    let topThree = 0;
    const seeds = [1, 2, 3, 4, 5, 6];
    for (const seed of seeds) {
      const w = createWorld({ seed, traitorMode: mode });
      run(w, 1500);
      const rank = rankSuspects(w).indexOf(w.traitor.id);
      if (rank === 0) topOne++;
      if (rank < 3) topThree++;
    }
    console.log(`${mode}: top1 ${topOne}/${seeds.length}, top3 ${topThree}/${seeds.length}`);
    assert.ok(topThree >= seeds.length - 1, `${mode} traitor should usually be a top 3 suspect`);
  });
}
