import type { CouncilMessage, Router, World } from "./types.ts";
import { pick } from "./rng.ts";

/**
 * Scripted voices for now. Each router speaks from what it can see.
 * Honest routers report real ledger gaps. The traitor lures traffic and frames neighbours.
 * Later: swap the text for LLM-written lines, keep these as the offline fallback.
 */
export function councilSpeaks(world: World): CouncilMessage | null {
  const speaker = pick(world.rng, world.routers);
  return speaker.id === world.traitor.id ? traitorSpeech(world, speaker) : honestSpeech(world, speaker);
}

const name = (world: World, id: string) => world.routers.find((r) => r.id === id)!.name;

const IDLE_LINES = [
  "My roads are quiet. Every envoy accounted for.",
  "The watch reports nothing strange tonight.",
  "We keep our ledgers honest. Ask anyone.",
];

function honestSpeech(world: World, me: Router): CouncilMessage {
  const base = { tick: world.tick, speaker: me.id };
  let worst: { n: string; claimed: number; got: number } | null = null;

  for (const n of world.neighbors[me.id]) {
    const claimed = world.claims[n].sent[me.id] ?? 0;
    const got = world.claims[me.id].received[n] ?? 0;
    if (claimed < 6) continue;
    if (!worst || claimed - got > worst.claimed - worst.got) worst = { n, claimed, got };
  }

  if (worst && (worst.claimed - worst.got) / worst.claimed > 0.15) {
    return {
      ...base,
      kind: "report",
      target: worst.n,
      text: `${name(world, worst.n)} swears it sent me ${worst.claimed} envoys. Only ${worst.got} arrived.`,
    };
  }
  return { ...base, kind: "boast", text: pick(world.rng, IDLE_LINES) };
}

function traitorSpeech(world: World, me: Router): CouncilMessage {
  const base = { tick: world.tick, speaker: me.id };
  const victim = pick(world.rng, world.neighbors[me.id]);
  const roll = world.rng();

  if (roll < 0.35) {
    return { ...base, kind: "boast", text: `My roads are the swiftest in the realm. Send your envoys through ${me.name}.` };
  }
  if (roll < 0.7) {
    return { ...base, kind: "accuse", target: victim, text: `Envoys keep dying past ${name(world, victim)}. Something rots there.` };
  }
  // A fake ledger complaint. The player can check the real numbers in the inspector.
  const sent = Math.max(8, world.claims[me.id].sent[victim] ?? 0);
  const fakeGot = Math.round(sent * 0.6);
  return {
    ...base,
    kind: "accuse",
    target: victim,
    text: `I sent ${sent} envoys to ${name(world, victim)}. They admit to ${fakeGot}.`,
  };
}
