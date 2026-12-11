import type { Packet, PacketStatus, RouterId, World } from "./types.ts";
import { pick } from "./rng.ts";
import { expectedPath, linkKey } from "./routing.ts";
import { shiftPacts } from "./pacts.ts";
import { councilSpeaks } from "./council.ts";
import { recomputeRoutes } from "./world.ts";

const HISTORY_LIMIT = 800;
const COUNCIL_LIMIT = 60;

/** Advance the realm by one tick. Mutates the world in place. */
export function step(world: World): void {
  world.tick++;
  const { config, tick } = world;

  if (tick % config.spawnEvery === 0) spawn(world);

  for (const p of world.packets) {
    if (p.status === "moving" && p.arriveTick <= tick) arrive(world, p);
  }
  const finished = world.packets.filter((p) => p.status !== "moving");
  world.packets = world.packets.filter((p) => p.status === "moving");
  world.history.push(...finished);
  if (world.history.length > HISTORY_LIMIT) world.history.splice(0, world.history.length - HISTORY_LIMIT);

  if (tick % config.pactEvery === 0) {
    say(world, shiftPacts(world));
    recomputeRoutes(world);
  }
  if (tick % config.councilEvery === 0) {
    const msg = councilSpeaks(world);
    if (msg) say(world, msg);
  }
}

function say(world: World, msg: World["council"][number]): void {
  world.council.push(msg);
  if (world.council.length > COUNCIL_LIMIT) world.council.shift();
}

function spawn(world: World): void {
  const honest = world.routers.filter((r) => r.id !== world.traitor.id).map((r) => r.id);
  const src = pick(world.rng, honest);
  let dst = pick(world.rng, honest);
  while (dst === src) dst = pick(world.rng, honest);

  launch(world, src, dst);
}

/** Put a new envoy on the road from src to dst. Returns it so callers can follow it. */
export function launch(world: World, src: RouterId, dst: RouterId, traced = false): Packet {
  const packet: Packet = {
    id: world.nextPacketId++,
    src,
    dst,
    ttl: world.config.ttl,
    route: [src],
    expected: expectedPath(world.nextHop, src, dst),
    from: src,
    to: src,
    departTick: world.tick,
    arriveTick: world.tick,
    status: "moving",
    lost: false,
    traced,
  };
  world.stats.sent++;
  world.packets.push(packet);
  forward(world, packet, src);
  return packet;
}

function arrive(world: World, p: Packet): void {
  if (p.lost) return end(world, p, "dropped", p.to);
  bump(world.truth[p.to].received, p.from);
  bump(world.claims[p.to].received, p.from);
  // TTL sanity check: each hop may only take 1. Anything lower points at the sender.
  if (p.ttl < world.config.ttl - p.route.length) world.ttlFlags[p.from]++;
  p.route.push(p.to);
  if (p.to === p.dst) return end(world, p, "delivered", p.to);
  forward(world, p, p.to);
}

/** Decide where a router sends a packet next. This is where betrayal happens. */
function forward(world: World, p: Packet, at: RouterId): void {
  const { rng, traitor, config } = world;
  const honestNext = world.nextHop[at][p.dst];
  let to = honestNext;
  let ttl = p.ttl - 1;
  if (ttl <= 0 || !to) return end(world, p, "expired", at);

  if (at === traitor.id && rng() < traitor.rate) {
    if (traitor.mode === "drop") {
      // Swallow it, but tell everyone it was passed on.
      bump(world.claims[at].sent, honestNext);
      return end(world, p, "dropped", at);
    }
    if (traitor.mode === "redirect") to = detour(world, p, at) ?? honestNext;
    if (traitor.mode === "tamper") ttl = 1; // Dies at the next hop, which then looks guilty.
  } else if (at !== traitor.id && rng() < config.honestDetour) {
    to = detour(world, p, at) ?? honestNext; // Honest congestion: noise for the player.
  }

  bump(world.truth[at].sent, to);
  bump(world.claims[at].sent, to);
  p.lost = rng() < config.honestLoss;
  p.from = at;
  p.to = to;
  p.ttl = ttl;
  p.departTick = world.tick;
  p.arriveTick = world.tick + world.latency[linkKey(at, to)];
}

function detour(world: World, p: Packet, at: RouterId): RouterId | null {
  const honestNext = world.nextHop[at][p.dst];
  const options = world.neighbors[at].filter((n) => n !== honestNext && n !== p.from);
  return options.length ? pick(world.rng, options) : null;
}

function end(world: World, p: Packet, status: Exclude<PacketStatus, "moving">, at: RouterId): void {
  p.status = status;
  p.endedAt = at;
  world.stats[status]++;
}

function bump(counts: Record<string, number>, key: string): void {
  counts[key] = (counts[key] ?? 0) + 1;
}
