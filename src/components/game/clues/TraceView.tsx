"use client";

import type { Packet, RouterId, World } from "@/engine/index.ts";

/** Follows a marked envoy live, then reports its real road. */
export function TraceView({ world, packet, target }: { world: World; packet: Packet | null; target: RouterId }) {
  const name = (id: RouterId) => world.routers.find((r) => r.id === id)!.name;
  if (!packet) return <p className="font-display text-lg opacity-70">No road runs through {name(target)} right now. Your question was spent.</p>;

  const road = packet.route.map(name).join(" → ");
  const split = packet.route.findIndex((id, i) => i > 0 && packet.expected[i] !== id);
  const strayedAt = split > 0 ? name(packet.route[split - 1]) : null;

  if (packet.status === "moving") {
    return <p className="font-display text-lg italic text-gold">On the road: {road} → {name(packet.to)}…</p>;
  }
  const endings = {
    delivered: `Arrived safely.`,
    dropped: `Vanished after ${name(packet.endedAt ?? packet.from)}.`,
    expired: `Died at ${name(packet.endedAt ?? packet.to)}, its seals all broken.`,
  } as const;
  const bad = packet.status !== "delivered" || strayedAt;
  return (
    <div className={`font-display text-lg leading-snug ${bad ? "text-ember" : ""}`}>
      <p>{endings[packet.status]}{strayedAt ? ` It left its planned road at ${strayedAt}.` : ""}</p>
      <p className="text-sm opacity-70">{road}</p>
    </div>
  );
}
