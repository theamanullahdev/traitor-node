"use client";

import type { Clue, RouterId, World } from "@/engine/index.ts";
import { TraceView } from "./TraceView";

interface Props {
  world: World;
  clue: Clue;
  onSelect: (id: RouterId) => void;
  /** AI-voiced wording, when one has arrived. */
  voiced?: string;
}

/** One answer from the casebook. Add a case here when a new question type is added. */
export function ClueView({ world, clue, onSelect, voiced }: Props) {
  const name = (id: RouterId) => world.routers.find((r) => r.id === id)!.name;

  switch (clue.kind) {
    case "ledger":
      return (
        <div className="text-sm tabular-nums">
          {clue.rows.map((r) => {
            const gap = r.claimedSent ? (r.claimedSent - r.theyReceived) / r.claimedSent : 0;
            return (
              <div key={r.neighbor} className={`flex justify-between gap-4 lg:justify-end ${gap > 0.15 ? "text-ember" : "opacity-80"}`}>
                <span className="font-display">to {name(r.neighbor)}</span>
                <span>claims {r.claimedSent}, they got {r.theyReceived}</span>
              </div>
            );
          })}
        </div>
      );
    case "seals": {
      const rate = clue.passed ? clue.broken / clue.passed : 0;
      return (
        <p className={`font-display text-lg leading-snug ${rate > 0.05 ? "text-ember" : ""}`}>
          {clue.broken} of {clue.passed} envoys it passed on arrived with too many broken seals.
        </p>
      );
    }
    case "suspect":
      return (
        <p className="font-display text-lg leading-snug">
          &ldquo;{voiced ?? clue.reason}&rdquo;
          {voiced && <span className="ml-2 align-middle text-[10px] uppercase tracking-[0.18em] not-italic opacity-40">AI voice</span>}
          {clue.named && (
            <button onClick={() => onSelect(clue.named!)} className="ml-2 text-sm not-italic text-gold hover:underline">
              → {name(clue.named)}
            </button>
          )}
        </p>
      );
    case "trace":
      return <TraceView world={world} packet={clue.packet} target={clue.target} />;
  }
}
