"use client";

import { MAP, allied, type Packet, type RouterId, type World } from "@/engine/index.ts";

interface Props {
  world: World;
  selected: RouterId | null;
  onSelect: (id: RouterId) => void;
}

export function Board({ world, selected, onSelect }: Props) {
  const byId = new Map(world.routers.map((r) => [r.id, r]));
  const color = new Map(world.houses.map((h) => [h.id, h.color]));
  const revealed = Boolean(world.verdict);

  return (
    <svg viewBox={`-40 -40 ${MAP.width + 80} ${MAP.height + 80}`} className="h-full w-full overflow-visible">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {world.links.map((l) => {
        const a = byId.get(l.a)!;
        const b = byId.get(l.b)!;
        const pact = a.house !== b.house && allied(world.pacts, a.house, b.house);
        return (
          <line key={`${l.a}-${l.b}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
            stroke={pact ? "var(--color-gold)" : "var(--color-parchment)"}
            strokeOpacity={pact ? 0.7 : 0.12}
            strokeWidth={pact ? 1.5 : 1}
            strokeDasharray={pact ? "2 6" : undefined}
            strokeLinecap="round" />
        );
      })}

      {world.packets.map((p) => <Envoy key={p.id} packet={p} world={world} />)}

      {world.routers.map((r) => {
        const isTraitor = revealed && r.id === world.traitor.id;
        const c = isTraitor ? "var(--color-ember)" : color.get(r.house);
        const isSelected = selected === r.id;
        return (
          <g key={r.id} onClick={() => onSelect(r.id)} className="cursor-pointer">
            <circle cx={r.x} cy={r.y} r={isSelected ? 30 : 18} fill={c} opacity={isSelected ? 0.35 : 0.18} filter="url(#glow)" />
            <circle cx={r.x} cy={r.y} r={isSelected ? 9 : 6} fill={c} />
            {isTraitor && <circle cx={r.x} cy={r.y} r={22} fill="none" stroke={c} strokeWidth={1.5} />}
            <text x={r.x} y={r.y - 18} textAnchor="middle"
              className={`font-display ${isSelected ? "text-[22px] italic" : "text-[17px]"}`}
              fill="var(--color-parchment)" opacity={isSelected || !selected ? 1 : 0.55}>
              {r.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Envoy({ packet: p, world }: { packet: Packet; world: World }) {
  const from = world.routers.find((r) => r.id === p.from)!;
  const to = world.routers.find((r) => r.id === p.to)!;
  const span = Math.max(1, p.arriveTick - p.departTick);
  const t = Math.min(1, Math.max(0, (world.tick - p.departTick) / span));
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  return <circle r={2.5} className="envoy" fill="var(--color-parchment)" style={{ transform: `translate(${x}px, ${y}px)` }} />;
}
