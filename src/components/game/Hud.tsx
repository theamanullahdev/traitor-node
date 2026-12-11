"use client";

import type { RouterId } from "@/engine/index.ts";
import type { GameApi } from "@/hooks/useGame";
import { coachLine } from "@/game/coach";
import { label, textLink } from "../ui";

export function Hud({ api, selected }: { api: GameApi; selected: RouterId | null }) {
  const { world, session } = api.game!;
  const { sent, delivered } = world.stats;
  const rate = sent ? Math.round((delivered / sent) * 100) : 100;
  const d = session.difficulty;

  return (
    <div className="on-map order-2 px-5 pt-4 lg:absolute lg:bottom-8 lg:left-10 lg:w-[20rem] lg:p-0">
      <div className="flex items-end gap-6">
        <Counter value={session.inquiriesLeft} of={d.inquiries} name="questions" />
        <Counter value={session.accusationsLeft} of={d.accusations} name="accusations" loud />
        <div className="ml-auto lg:ml-0">
          <div className={`font-display text-2xl leading-none tabular-nums ${rate < 80 ? "text-ember" : "opacity-70"}`}>{rate}%</div>
          <div className={`${label} mt-1`}>delivered</div>
        </div>
      </div>
      <p className="mt-3 font-display text-lg italic leading-snug text-gold">{coachLine(session, world, selected)}</p>
      <nav className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <button className={textLink(true)} onClick={() => api.setPaused(!api.paused)}>{api.paused ? "Resume" : "Pause"}</button>
        {[1, 2, 4].map((s) => (
          <button key={s} className={textLink(api.speed === s)} onClick={() => api.setSpeed(s)}>{s}×</button>
        ))}
        <button className={textLink()} onClick={api.quit}>Quit</button>
      </nav>
    </div>
  );
}

function Counter({ value, of, name, loud }: { value: number; of: number; name: string; loud?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline gap-1">
        <span className={`font-display text-4xl leading-none tabular-nums lg:text-5xl ${loud && value === 1 ? "text-ember" : ""}`}>{value}</span>
        <span className="text-sm opacity-40">/ {of}</span>
      </div>
      <div className={`${label} mt-1`}>{name}</div>
    </div>
  );
}
