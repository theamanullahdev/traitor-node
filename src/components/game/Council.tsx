"use client";

import type { RouterId, World } from "@/engine/index.ts";

/** Free gossip from the council. Cheap to read, not to be trusted blindly. */
export function Council({ world, onSelect }: { world: World; onSelect: (id: RouterId) => void }) {
  const colorOf = (id: string) => {
    const r = world.routers.find((x) => x.id === id);
    return world.houses.find((h) => h.id === r?.house)?.color;
  };
  const name = (id: string) => world.routers.find((r) => r.id === id)?.name ?? "Herald";
  const messages = [...world.council].reverse().slice(0, 14);

  return (
    <ol className="lg:text-right">
      <li className="mb-4 text-xs leading-snug opacity-50">Rumours are free. Some are true. The traitor speaks here too.</li>
      {messages.length === 0 && <li className="font-display text-xl italic opacity-50">Silence, for now.</li>}
      {messages.map((m, i) => (
        <li key={`${m.tick}-${i}`} className="mb-4" style={{ opacity: Math.max(0.35, 1 - i * 0.08) }}>
          <p className={`font-display leading-snug ${i === 0 ? "text-xl" : "text-base"} ${m.kind === "accuse" ? "italic" : ""}`}>&ldquo;{m.text}&rdquo;</p>
          {m.speaker === "herald" ? (
            <span className="text-[11px] uppercase tracking-[0.18em] text-gold">The herald</span>
          ) : (
            <button className="text-[11px] uppercase tracking-[0.18em] hover:underline" style={{ color: colorOf(m.speaker) }} onClick={() => onSelect(m.speaker)}>
              {name(m.speaker)}
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}
