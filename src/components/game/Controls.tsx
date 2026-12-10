"use client";

import type { World } from "@/engine/index.ts";
import type { useWorld } from "@/hooks/useWorld";

interface Props {
  world: World;
  sim: ReturnType<typeof useWorld>;
  hint: boolean;
  setHint: (v: boolean) => void;
  onNewGame: () => void;
}

const link = (on = false) =>
  `uppercase tracking-[0.18em] text-[11px] transition-opacity hover:opacity-100 ${on ? "opacity-100 underline decoration-ember underline-offset-4" : "opacity-45"}`;

export function Controls({ world, sim, hint, setHint, onNewGame }: Props) {
  const { sent, delivered } = world.stats;
  const rate = sent ? Math.round((delivered / sent) * 100) : 100;

  return (
    <div className="on-map absolute bottom-8 left-10">
      <div className="mb-5 flex items-end gap-8">
        <div>
          <div className={`font-display text-7xl leading-none tabular-nums ${rate < 80 ? "text-ember" : ""}`}>{rate}%</div>
          <div className="mt-1 text-[11px] uppercase tracking-[0.18em] opacity-45">envoys delivered</div>
        </div>
        <div>
          <div className="font-display text-3xl leading-none tabular-nums opacity-70">{world.tick}</div>
          <div className="mt-1 text-[11px] uppercase tracking-[0.18em] opacity-45">tick</div>
        </div>
      </div>
      <nav className="flex items-baseline gap-5">
        <button className={link(true)} onClick={() => sim.setPaused(!sim.paused)}>{sim.paused ? "Resume" : "Pause"}</button>
        {[1, 2, 4].map((s) => (
          <button key={s} className={link(sim.speed === s)} onClick={() => sim.setSpeed(s)}>{s}×</button>
        ))}
        <button className={link(hint)} onClick={() => setHint(!hint)}>Maester</button>
        <button className={link()} onClick={onNewGame}>New realm</button>
      </nav>
    </div>
  );
}
