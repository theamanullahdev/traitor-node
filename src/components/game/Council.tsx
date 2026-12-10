"use client";

import type { RouterId, World } from "@/engine/index.ts";

export function Council({ world, onSelect }: { world: World; onSelect: (id: RouterId) => void }) {
  const colorOf = (id: string) => {
    const r = world.routers.find((x) => x.id === id);
    return world.houses.find((h) => h.id === r?.house)?.color;
  };
  const name = (id: string) => world.routers.find((r) => r.id === id)?.name ?? "Herald";
  const messages = [...world.council].reverse().slice(0, 14);

  return (
    <aside className="on-map absolute bottom-8 right-10 top-8 w-[22rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
      <div className="mb-4 text-right text-[11px] uppercase tracking-[0.18em] opacity-40">The council speaks</div>
      {messages.length === 0 && <p className="text-right font-display text-xl italic opacity-50">Silence, for now.</p>}
      <ol>
        {messages.map((m, i) => (
          <li key={`${m.tick}-${i}`} className="mb-4 text-right" style={{ opacity: Math.max(0.25, 1 - i * 0.09) }}>
            <p className={`font-display leading-snug ${i === 0 ? "text-2xl" : "text-base"} ${m.kind === "accuse" ? "italic" : ""}`}>
              &ldquo;{m.text}&rdquo;
            </p>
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
    </aside>
  );
}
