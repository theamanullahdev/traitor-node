"use client";

import { routerName, type World } from "@/engine/index.ts";

const MODE_TEXT = {
  drop: "swallowed envoys and swore it passed them on",
  redirect: "led envoys down the wrong roads",
  tamper: "poisoned envoys so they died one hop later",
} as const;

export function Verdict({ world, onNewGame }: { world: World; onNewGame: () => void }) {
  const v = world.verdict!;
  const traitor = routerName(world, world.traitor.id);

  return (
    <div className="absolute inset-0 flex flex-col justify-center bg-night/85 px-[10vw]">
      <h2 className={`font-display text-[clamp(4rem,12vw,11rem)] italic leading-[0.85] ${v.correct ? "text-gold" : "text-ember"}`}>
        {v.correct ? "Unmasked." : "Innocent blood."}
      </h2>
      <p className="mt-8 max-w-2xl font-display text-2xl leading-snug opacity-85">
        {!v.correct && `${routerName(world, v.accused)} was loyal. `}
        {traitor} {MODE_TEXT[world.traitor.mode]}. Judged at tick {v.tick}.
      </p>
      <button onClick={onNewGame} className="mt-10 self-start text-[11px] uppercase tracking-[0.25em] opacity-60 hover:opacity-100">
        Raise a new realm →
      </button>
    </div>
  );
}
