"use client";

import { useState } from "react";
import type { ClueKind, RouterId } from "@/engine/index.ts";
import type { GameApi } from "@/hooks/useGame";
import { accuseHoldfast, ask, toggleMark, type Mark } from "@/game/session";
import { voiceLine } from "@/lib/voice/client";
import { Board } from "./Board";
import { Hud } from "./Hud";
import { HoldfastPanel } from "./HoldfastPanel";
import { Sidebar } from "./Sidebar";
import { EndScreen } from "./EndScreen";

/** Mobile: a stacked page with a bottom sheet. Desktop (lg): the realm fills the screen and panels float on it. */
export function Play({ api }: { api: GameApi }) {
  const { world, session } = api.game!;
  const [selected, setSelected] = useState<RouterId | null>(null);
  const [tab, setTab] = useState<"case" | "rumours">("case");

  const onAsk = (kind: ClueKind) => {
    const clue = selected ? ask(session, world, kind, selected) : null;
    if (!clue) return;
    setTab("case");
    api.refresh();
    if (clue.kind !== "suspect") return;
    // Only testimony is voiced: one small request per question, at most a handful per game.
    const entryId = session.casebook[0].id;
    const r = world.routers.find((x) => x.id === clue.target)!;
    const h = world.houses.find((x) => x.id === r.house)!;
    const named = clue.named ? world.routers.find((x) => x.id === clue.named)!.name : undefined;
    voiceLine({ speaker: r.name, house: h.name, motto: h.motto, loyal: r.id !== world.traitor.id, fact: clue.reason, named }).then((line) => {
      if (line) {
        session.voices[entryId] = line;
        api.refresh();
      }
    });
  };
  const onMark = (mark: Mark) => {
    if (!selected) return;
    toggleMark(session, selected, mark);
    api.refresh();
  };
  const onAccuse = () => {
    if (!selected) return;
    accuseHoldfast(session, world, selected);
    api.refresh();
  };

  return (
    <main className="relative flex min-h-dvh flex-col lg:block lg:h-dvh lg:overflow-hidden">
      <div className="order-3 aspect-[980/640] w-full lg:absolute lg:inset-0 lg:aspect-auto lg:py-2 lg:pl-[23vw] lg:pr-[26vw]">
        <Board world={world} session={session} selected={selected} onSelect={setSelected} />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[36vw] bg-gradient-to-r from-night via-night/85 to-transparent lg:block" />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[36vw] bg-gradient-to-l from-night via-night/85 to-transparent lg:block" />

      <header className="on-map order-1 flex items-baseline justify-between px-5 pt-5 lg:pointer-events-none lg:absolute lg:left-10 lg:top-8 lg:block lg:p-0">
        <h1 className="font-display text-4xl leading-none tracking-tight lg:text-[clamp(3rem,5.5vw,5.5rem)] lg:leading-[0.85]">
          Traitor <span className="italic text-ember">Node</span>
        </h1>
        <span className="text-[11px] uppercase tracking-[0.18em] opacity-50 lg:mt-2 lg:block">{session.difficulty.name}</span>
      </header>

      <Hud api={api} selected={selected} />
      <HoldfastPanel world={world} session={session} selected={selected}
        onClose={() => setSelected(null)} onAsk={onAsk} onMark={onMark} onAccuse={onAccuse} />
      <Sidebar world={world} session={session} tab={tab} setTab={setTab} onSelect={setSelected} />
      {session.outcome && <EndScreen world={world} session={session} onAgain={() => api.start(session.difficulty)} onMenu={api.quit} />}
    </main>
  );
}
