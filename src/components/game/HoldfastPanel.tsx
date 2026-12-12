"use client";

import { useState } from "react";
import { QUESTIONS, type ClueKind, type RouterId, type World } from "@/engine/index.ts";
import type { Mark, Session } from "@/game/session";
import { label } from "../ui";
import { ClueView } from "./clues/ClueView";

interface Props {
  world: World;
  session: Session;
  selected: RouterId | null;
  onClose: () => void;
  onAsk: (kind: ClueKind) => void;
  onMark: (mark: Mark) => void;
  onAccuse: () => void;
}

/** Mobile: a bottom sheet. Desktop: a column floating on the left of the realm. */
const shell =
  "on-map quiet-scroll fixed inset-x-0 bottom-0 z-30 max-h-[58dvh] overflow-y-auto rounded-t-2xl border-t border-parchment/10 bg-night/95 p-5 pb-8 backdrop-blur " +
  "lg:absolute lg:inset-auto lg:bottom-56 lg:left-10 lg:top-[22%] lg:max-h-none lg:w-[20rem] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none";

export function HoldfastPanel({ world, session, selected, onClose, onAsk, onMark, onAccuse }: Props) {
  const [confirming, setConfirming] = useState<RouterId | null>(null);
  if (!selected) return <Idle />;

  const router = world.routers.find((r) => r.id === selected)!;
  const house = world.houses.find((h) => h.id === router.house)!;
  const exiled = session.exiled.includes(selected);
  const mark = session.marks[selected];
  const over = Boolean(session.outcome);
  const latestEntry = session.casebook[0]?.clue.target === selected ? session.casebook[0] : null;
  const latest = latestEntry?.clue ?? null;

  return (
    <section className={shell}>
      <button onClick={onClose} className={`${label} hover:opacity-100`}>× close</button>
      <h2 className="mt-1 font-display text-4xl italic leading-none">{router.name}</h2>
      <p className="mt-1 text-sm" style={{ color: house.color }}>{house.name}, &ldquo;{house.motto}&rdquo;</p>

      {exiled ? (
        <p className="mt-5 font-display text-xl italic opacity-70">Exiled. It was loyal all along.</p>
      ) : (
        <>
          <div className="mt-4 flex gap-5">
            {(["trusted", "suspect"] as const).map((m) => (
              <button key={m} onClick={() => onMark(m)}
                className={`text-sm transition-opacity ${mark === m ? (m === "suspect" ? "text-ember" : "text-parchment") : "opacity-45 hover:opacity-90"}`}>
                {mark === m ? "●" : "○"} {m === "trusted" ? "I trust it" : "I suspect it"}
              </button>
            ))}
          </div>

          {latest && (
            <div className="mt-4 border-l-2 border-gold pl-3">
              <div className={label}>Latest answer</div>
              <ClueView world={world} clue={latest} onSelect={() => {}} voiced={latestEntry ? session.voices[latestEntry.id] : undefined} />
            </div>
          )}

          <div className={`${label} mt-5`}>Ask {router.name} · {session.inquiriesLeft} left</div>
          <ul className="mt-1">
            {QUESTIONS.map((q) => (
              <li key={q.kind}>
                <button disabled={session.inquiriesLeft === 0 || over} onClick={() => onAsk(q.kind)}
                  className="group w-full border-b border-parchment/10 py-2.5 text-left disabled:opacity-30">
                  <div className="font-display text-lg leading-tight group-enabled:group-hover:text-gold">{q.label}</div>
                  <div className="text-xs leading-snug opacity-55">{q.blurb}</div>
                </button>
              </li>
            ))}
          </ul>

          {!over && (
            <button
              onClick={() => (confirming === selected ? (onAccuse(), setConfirming(null)) : setConfirming(selected))}
              className="mt-5 font-display text-2xl italic text-ember decoration-1 underline-offset-8 hover:underline">
              {confirming === selected ? `Yes. Condemn ${router.name}.` : `Accuse ${router.name} →`}
            </button>
          )}
          <div className={`${label} mt-1`}>{session.accusationsLeft} accusation{session.accusationsLeft === 1 ? "" : "s"} left</div>
        </>
      )}
    </section>
  );
}

function Idle() {
  return (
    <section className="on-map absolute left-10 top-[34%] hidden w-[18rem] lg:block">
      <p className="font-display text-2xl italic leading-snug">Tap a holdfast to question it.</p>
      <p className="mt-3 text-sm leading-relaxed opacity-60">
        The traitor may swallow envoys, lead them astray, or break their seals so a neighbour takes the blame. It promises the swiftest roads to pull traffic in, and it lies when asked.
      </p>
    </section>
  );
}
