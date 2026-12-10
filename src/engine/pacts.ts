import type { CouncilMessage, House, Pact, World } from "./types.ts";
import { shuffle, type Rng } from "./rng.ts";
import { allied } from "./routing.ts";

const MAX_PACTS = 3;

export function initialPacts(rng: Rng, houses: House[]): Pact[] {
  const [a, b, c, d] = shuffle(rng, houses.map((h) => h.id));
  return [
    { a, b, sinceTick: 0 },
    { a: c, b: d, sinceTick: 0 },
  ];
}

/** Alliances shift over time. Routes follow the alliances, so traffic moves too. */
export function shiftPacts(world: World): CouncilMessage {
  const { rng, houses, pacts, tick } = world;
  const name = (id: string) => houses.find((h) => h.id === id)!.name;

  if (pacts.length > 0 && (pacts.length >= MAX_PACTS || rng() < 0.5)) {
    const [gone] = pacts.splice(Math.floor(rng() * pacts.length), 1);
    return { tick, speaker: "herald", kind: "pact", text: `${name(gone.a)} breaks faith with ${name(gone.b)}.` };
  }

  const options: [string, string][] = [];
  for (let i = 0; i < houses.length; i++) {
    for (let j = i + 1; j < houses.length; j++) {
      if (!allied(pacts, houses[i].id, houses[j].id)) options.push([houses[i].id, houses[j].id]);
    }
  }
  const [a, b] = options[Math.floor(rng() * options.length)];
  pacts.push({ a, b, sinceTick: tick });
  return { tick, speaker: "herald", kind: "pact", text: `${name(a)} and ${name(b)} swear a pact.` };
}
