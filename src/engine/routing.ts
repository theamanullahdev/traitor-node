import type { Link, Pact, RouterId, World } from "./types.ts";

export type NextHops = Record<RouterId, Record<RouterId, RouterId>>;

export function linkKey(a: RouterId, b: RouterId): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function buildNeighbors(ids: RouterId[], links: Link[]): Record<RouterId, RouterId[]> {
  const out: Record<RouterId, RouterId[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const l of links) {
    out[l.a].push(l.b);
    out[l.b].push(l.a);
  }
  return out;
}

export function allied(pacts: Pact[], a: string, b: string): boolean {
  return pacts.some((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
}

/**
 * Advertised cost of a road. Allies give each other cheaper roads.
 * The traitor advertises its own roads as cheaper than they are (like a route hijack),
 * which pulls traffic through it.
 */
export function routeCost(world: Pick<World, "routers" | "pacts" | "traitor">, link: Link): number {
  const house = (id: RouterId) => world.routers.find((r) => r.id === id)!.house;
  const ha = house(link.a);
  const hb = house(link.b);
  let cost = link.latency;
  if (ha === hb || allied(world.pacts, ha, hb)) cost *= 0.75;
  if (link.a === world.traitor.id || link.b === world.traitor.id) cost *= 1 - world.traitor.lure;
  return cost;
}

/** Dijkstra from every destination. table[u][dst] is u's next hop toward dst. */
export function computeNextHops(ids: RouterId[], links: Link[], cost: (l: Link) => number): NextHops {
  const adj = new Map<RouterId, { to: RouterId; w: number }[]>(ids.map((id) => [id, []]));
  for (const l of links) {
    const w = cost(l);
    adj.get(l.a)!.push({ to: l.b, w });
    adj.get(l.b)!.push({ to: l.a, w });
  }

  const table: NextHops = Object.fromEntries(ids.map((id) => [id, {}]));
  for (const dst of ids) {
    const dist = new Map<RouterId, number>(ids.map((id) => [id, Infinity]));
    const done = new Set<RouterId>();
    dist.set(dst, 0);
    while (done.size < ids.length) {
      let u: RouterId | null = null;
      for (const id of ids) {
        if (!done.has(id) && (u === null || dist.get(id)! < dist.get(u)!)) u = id;
      }
      if (u === null || dist.get(u) === Infinity) break;
      done.add(u);
      for (const { to, w } of adj.get(u)!) {
        const nd = dist.get(u)! + w;
        if (nd < dist.get(to)!) {
          dist.set(to, nd);
          table[to][dst] = u;
        }
      }
    }
  }
  return table;
}

export function expectedPath(table: NextHops, src: RouterId, dst: RouterId): RouterId[] {
  const path = [src];
  let cur = src;
  while (cur !== dst && path.length <= Object.keys(table).length) {
    cur = table[cur][dst];
    if (!cur) break;
    path.push(cur);
  }
  return path;
}
