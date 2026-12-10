import type { Ledger, RouterId, Traitor, TraitorMode, World, WorldConfig } from "./types.ts";
import { createRng, pick } from "./rng.ts";
import { buildRealm } from "./topology.ts";
import { buildNeighbors, computeNextHops, linkKey, routeCost } from "./routing.ts";
import { initialPacts } from "./pacts.ts";

export const MODES: TraitorMode[] = ["drop", "redirect", "tamper"];

export const DEFAULT_CONFIG: WorldConfig = {
  seed: 7,
  ttl: 10,
  spawnEvery: 2,
  honestLoss: 0.02,
  honestDetour: 0.04,
  traitorRate: 0.4,
  councilEvery: 25,
  pactEvery: 150,
};

const emptyLedgers = (ids: RouterId[]): Record<RouterId, Ledger> =>
  Object.fromEntries(ids.map((id) => [id, { sent: {}, received: {} }]));

export function createWorld(partial: Partial<WorldConfig> = {}): World {
  const config = { ...DEFAULT_CONFIG, ...partial };
  const rng = createRng(config.seed);
  const { houses, routers, links } = buildRealm(rng);
  const ids = routers.map((r) => r.id);
  const neighbors = buildNeighbors(ids, links);

  // The traitor sits somewhere busy, so it actually handles traffic.
  const busy = ids.filter((id) => neighbors[id].length >= 3);
  const traitor: Traitor = {
    id: pick(rng, busy),
    mode: config.traitorMode ?? pick(rng, MODES),
    rate: config.traitorRate,
    lure: 0.4,
  };

  const world: World = {
    config,
    tick: 0,
    rng,
    houses,
    routers,
    links,
    latency: Object.fromEntries(links.map((l) => [linkKey(l.a, l.b), l.latency])),
    neighbors,
    nextHop: {},
    pacts: initialPacts(rng, houses),
    traitor,
    packets: [],
    history: [],
    nextPacketId: 1,
    truth: emptyLedgers(ids),
    claims: emptyLedgers(ids),
    ttlFlags: Object.fromEntries(ids.map((id) => [id, 0])),
    council: [],
    stats: { sent: 0, delivered: 0, dropped: 0, expired: 0 },
  };
  recomputeRoutes(world);
  return world;
}

export function recomputeRoutes(world: World): void {
  const ids = world.routers.map((r) => r.id);
  world.nextHop = computeNextHops(ids, world.links, (l) => routeCost(world, l));
}

export function routerName(world: World, id: RouterId): string {
  return world.routers.find((r) => r.id === id)?.name ?? id;
}

export function accuse(world: World, id: RouterId): void {
  if (world.verdict) return;
  world.verdict = { accused: id, correct: id === world.traitor.id, tick: world.tick };
}
