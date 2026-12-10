"use client";

import { useMemo, useState } from "react";
import { accuse, gatherEvidence, type RouterId } from "@/engine/index.ts";
import { useWorld } from "@/hooks/useWorld";
import { Board } from "./Board";
import { Controls } from "./Controls";
import { Council } from "./Council";
import { Inspector } from "./Inspector";
import { Verdict } from "./Verdict";

export function Game() {
  const sim = useWorld();
  const { world, frame } = sim;
  const [selected, setSelected] = useState<RouterId | null>(null);
  const [hint, setHint] = useState(false);
  const evidence = useMemo(() => gatherEvidence(world), [world, frame]);

  const onNewGame = () => {
    setSelected(null);
    sim.newGame();
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      {/* The realm is the stage. Everything else sits on top of it. */}
      <div className="absolute inset-0 py-2 pl-[17vw] pr-[22vw]">
        <Board world={world} selected={selected} onSelect={setSelected} />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[34vw] bg-gradient-to-r from-night via-night/85 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[34vw] bg-gradient-to-l from-night via-night/85 to-transparent" />

      <header className="on-map pointer-events-none absolute left-10 top-8">
        <h1 className="font-display text-[clamp(3.5rem,8vw,8rem)] leading-[0.82] tracking-tight">
          Traitor
          <br />
          <span className="italic text-ember">Node</span>
        </h1>
        <p className={`mt-4 max-w-[17rem] text-sm leading-relaxed opacity-60 ${selected ? "invisible" : ""}`}>
          Twelve holdfasts carry the realm&apos;s envoys. One has turned. Read the ledgers. Name it.
        </p>
      </header>

      <Inspector
        world={world}
        evidence={evidence}
        selected={selected}
        hint={hint}
        onAccuse={(id) => { accuse(world, id); sim.refresh(); }}
        onClose={() => setSelected(null)}
      />
      <Controls world={world} sim={sim} hint={hint} setHint={setHint} onNewGame={onNewGame} />
      <Council world={world} onSelect={setSelected} />
      {world.verdict && <Verdict world={world} onNewGame={onNewGame} />}
    </main>
  );
}
