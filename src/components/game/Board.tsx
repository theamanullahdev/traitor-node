"use client";

import { MAP, allied, type Packet, type RouterId, type World } from "@/engine/index.ts";
import type { Session } from "@/game/session";

interface Props {
  world: World;
  session: Session;
  selected: RouterId | null;
  onSelect: (id: RouterId) => void;
}

const PAD = 40;

export function Board({ world, session, selected, onSelect }: Props) {
  const byId = new Map(world.routers.map((r) => [r.id, r]));
  const color = new Map(world.houses.map((h) => [h.id, h.color]));
  const revealed = Boolean(world.verdict);

  return (
    <svg viewBox={`${-PAD} ${-PAD} ${MAP.width + 2 * PAD} ${MAP.height + 2 * PAD}`} className="h-full w-full overflow-visible">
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
            strokeOpacity={pact ? 0.7 : 0.14} strokeWidth={pact ? 2 : 1.2}
            strokeDasharray={pact ? "2 7" : undefined} strokeLinecap="round" />
        );
      })}

      {world.packets.map((p) => <Envoy key={p.id} packet={p} world={world} />)}

      {world.routers.map((r) => {
        const exiled = session.exiled.includes(r.id);
        const mark = session.marks[r.id];
        const isTraitor = revealed && r.id === world.traitor.id;
        const isSelected = selected === r.id;
        const c = isTraitor ? "var(--color-ember)" : exiled ? "#6b7280" : color.get(r.house);
        return (
          <g key={r.id} onClick={() => onSelect(r.id)} className="cursor-pointer" opacity={exiled ? 0.45 : 1}>
            <circle cx={r.x} cy={r.y} r={46} fill="transparent" />
            <circle cx={r.x} cy={r.y} r={isSelected ? 32 : 20} fill={c} opacity={isSelected ? 0.4 : 0.2} filter="url(#glow)" />
            <circle cx={r.x} cy={r.y} r={isSelected ? 10 : 7} fill={c} />
            {mark === "suspect" && <circle cx={r.x} cy={r.y} r={17} fill="none" stroke="var(--color-ember)" strokeWidth={2} strokeDasharray="4 4" />}
            {mark === "trusted" && !exiled && <circle cx={r.x} cy={r.y} r={17} fill="none" stroke="var(--color-parchment)" strokeOpacity={0.5} strokeWidth={1.5} />}
            {isTraitor && <circle cx={r.x} cy={r.y} r={24} fill="none" stroke={c} strokeWidth={2} />}
            <text x={r.x} y={r.y - 22} textAnchor="middle" fill="var(--color-parchment)"
              opacity={isSelected || !selected ? 1 : 0.6}
              textDecoration={exiled ? "line-through" : undefined}
              className={`font-display text-[30px] lg:text-[17px] ${isSelected ? "italic" : ""}`}>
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
  return (
    <g className="envoy" style={{ transform: `translate(${x}px, ${y}px)` }}>
      {p.traced && <circle r={12} fill="var(--color-gold)" opacity={0.35} filter="url(#glow)" />}
      <circle r={p.traced ? 6 : 3} fill={p.traced ? "var(--color-gold)" : "var(--color-parchment)"} />
    </g>
  );
}
