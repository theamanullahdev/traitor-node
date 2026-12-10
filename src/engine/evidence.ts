import type { RouterId, World } from "./types.ts";

export interface NeighborLedger {
  neighbor: RouterId;
  /** This router claims it sent this many to the neighbour. */
  claimedSent: number;
  /** The neighbour says it received this many from this router. */
  theyReceived: number;
}

export interface RouterEvidence {
  id: RouterId;
  ledger: NeighborLedger[];
  /** Share of claimed sends that never showed up downstream. */
  ledgerGap: number;
  /** Packets whose promised path ran through this router. */
  through: number;
  /** Of those, how many failed (dropped or expired). Network tomography. */
  failedThrough: number;
  /** Delivered packets that left their promised path at this router. */
  detours: number;
  /** Packets that died of old age here. */
  expiries: number;
  /** Share of sent packets that arrived with an impossible TTL. */
  ttlRate: number;
  /** 0..1 blended score. Shown only as the optional hint. */
  suspicion: number;
}

export function gatherEvidence(world: World): Record<RouterId, RouterEvidence> {
  const out: Record<RouterId, RouterEvidence> = {};
  for (const r of world.routers) {
    const ledger = world.neighbors[r.id].map((n) => ({
      neighbor: n,
      claimedSent: world.claims[r.id].sent[n] ?? 0,
      theyReceived: world.claims[n].received[r.id] ?? 0,
    }));
    const sent = ledger.reduce((s, l) => s + l.claimedSent, 0);
    const missing = ledger.reduce((s, l) => s + Math.max(0, l.claimedSent - l.theyReceived), 0);
    out[r.id] = {
      id: r.id, ledger, ledgerGap: sent ? missing / sent : 0,
      through: 0, failedThrough: 0, detours: 0, expiries: 0,
      ttlRate: sent ? world.ttlFlags[r.id] / sent : 0,
      suspicion: 0,
    };
  }

  for (const p of world.history) {
    const middle = p.expected.slice(1, -1);
    const failed = p.status === "dropped" || p.status === "expired";
    for (const id of middle) {
      out[id].through++;
      if (failed) out[id].failedThrough++;
    }
    if (p.status === "expired" && p.endedAt) out[p.endedAt].expiries++;
    const split = firstDeviation(p.route, p.expected);
    if (split) out[split].detours++;
  }

  for (const e of Object.values(out)) {
    const failRate = e.through ? e.failedThrough / e.through : 0;
    const detourRate = e.through ? Math.min(1, e.detours / e.through) : 0;
    const signals = [
      [0.3, Math.min(1, e.ledgerGap * 3)],
      [0.3, Math.min(1, e.ttlRate * 3)],
      [0.2, Math.min(1, detourRate * 2)],
      [0.2, failRate],
    ];
    e.suspicion = signals.reduce((s, [w, v]) => s + w * v, 0);
  }
  return out;
}

function firstDeviation(route: RouterId[], expected: RouterId[]): RouterId | null {
  for (let i = 1; i < route.length && i < expected.length; i++) {
    if (route[i] !== expected[i]) return route[i - 1];
  }
  return null;
}

export function rankSuspects(world: World): RouterId[] {
  const ev = gatherEvidence(world);
  return Object.values(ev).sort((a, b) => b.suspicion - a.suspicion).map((e) => e.id);
}
