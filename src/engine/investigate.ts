import type { Packet, RouterId, World } from "./types.ts";
import { pick } from "./rng.ts";
import { expectedPath } from "./routing.ts";
import { gatherEvidence, type NeighborLedger } from "./evidence.ts";
import { launch } from "./step.ts";

/**
 * The questions a player can put to a holdfast. Each costs one inquiry.
 * New question types plug in here: add a kind, a Question entry and a case in investigate().
 */
export type ClueKind = "ledger" | "seals" | "suspect" | "trace";

export interface Question {
  kind: ClueKind;
  label: string;
  ask: string;
  blurb: string;
}

export const QUESTIONS: Question[] = [
  { kind: "ledger", label: "Audit its ledger", ask: "How many envoys did you pass to each neighbour?", blurb: "Compare what it claims it sent with what its neighbours actually received." },
  { kind: "seals", label: "Inspect its seals", ask: "Show me the seals on the envoys you passed on.", blurb: "Each hop may break one seal. Envoys arriving with too many broken seals were tampered with." },
  { kind: "suspect", label: "Ask whom it suspects", ask: "Whom do you suspect?", blurb: "Loyal holdfasts point at what they saw. The traitor points at an innocent." },
  { kind: "trace", label: "Send a marked envoy", ask: "Let a marked envoy pass through you.", blurb: "Follow one envoy on its real road. The answer arrives when it lands or dies." },
];

interface Base {
  target: RouterId;
  tick: number;
}
export interface LedgerClue extends Base { kind: "ledger"; rows: NeighborLedger[] }
export interface SealsClue extends Base { kind: "seals"; broken: number; passed: number }
export interface SuspectClue extends Base { kind: "suspect"; named: RouterId | null; reason: string }
export interface TraceClue extends Base { kind: "trace"; packet: Packet | null }
export type Clue = LedgerClue | SealsClue | SuspectClue | TraceClue;

export function investigate(world: World, kind: ClueKind, target: RouterId): Clue {
  const base = { target, tick: world.tick };
  switch (kind) {
    case "ledger":
      return { ...base, kind, rows: gatherEvidence(world)[target].ledger.map((r) => ({ ...r })) };
    case "seals": {
      const passed = Object.values(world.claims[target].sent).reduce((s, n) => s + n, 0);
      return { ...base, kind, broken: world.ttlFlags[target], passed };
    }
    case "suspect":
      return { ...base, kind, ...testimony(world, target) };
    case "trace":
      return { ...base, kind, packet: traceThrough(world, target) };
  }
}

const nameOf = (world: World, id: RouterId) => world.routers.find((r) => r.id === id)!.name;

/** What a holdfast says when asked whom it suspects. Only the traitor lies. */
function testimony(world: World, me: RouterId): { named: RouterId | null; reason: string } {
  const neighbors = world.neighbors[me];
  if (me === world.traitor.id) {
    const victim = pick(world.rng, neighbors);
    const lie = pick(world.rng, [
      `Half the envoys I send to ${nameOf(world, victim)} never arrive.`,
      `Envoys from ${nameOf(world, victim)} reach me with broken seals.`,
      `${nameOf(world, victim)} sends envoys down strange roads.`,
    ]);
    return { named: victim, reason: lie };
  }

  // A loyal holdfast only judges its own neighbours, from evidence it could see.
  const ev = gatherEvidence(world);
  const worst = neighbors.map((n) => ev[n]).sort((a, b) => b.suspicion - a.suspicion)[0];
  if (!worst || worst.suspicion < 0.15) return { named: null, reason: "My neighbours keep honest roads, as far as I can see." };
  const name = nameOf(world, worst.id);
  if (worst.ledgerGap > 0.12) return { named: worst.id, reason: `${name} swears it sends more envoys than ever arrive.` };
  if (worst.ttlRate > 0.05) return { named: worst.id, reason: `Envoys from ${name} arrive with too many broken seals.` };
  if (worst.detours > 5) return { named: worst.id, reason: `Envoys passing ${name} wander off their roads.` };
  return { named: worst.id, reason: `Too many envoys die on roads through ${name}.` };
}

/** Launch a marked envoy whose planned road runs through the target. */
function traceThrough(world: World, target: RouterId): Packet | null {
  const honest = world.routers.map((r) => r.id).filter((id) => id !== target && id !== world.traitor.id);
  const pairs: [RouterId, RouterId][] = [];
  for (const s of honest) for (const d of honest) {
    if (s === d) continue;
    const path = expectedPath(world.nextHop, s, d);
    if (path.slice(1, -1).includes(target)) pairs.push([s, d]);
  }
  if (pairs.length === 0) return null;
  const [src, dst] = pick(world.rng, pairs);
  return launch(world, src, dst, true);
}
