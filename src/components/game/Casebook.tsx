"use client";

import { FIELD_NOTES, QUESTIONS, type RouterId, type World } from "@/engine/index.ts";
import type { Session } from "@/game/session";
import { ClueView } from "./clues/ClueView";
import { label } from "../ui";

export function Casebook({ world, session, onSelect }: { world: World; session: Session; onSelect: (id: RouterId) => void }) {
  const name = (id: RouterId) => world.routers.find((r) => r.id === id)!.name;

  if (session.casebook.length === 0) {
    return <p className="font-display text-xl italic leading-snug opacity-60 lg:text-right">Empty for now. Every answer you get is written here.</p>;
  }
  return (
    <ol className="space-y-6 lg:text-right">
      {session.casebook.map(({ id, clue }) => {
        const q = QUESTIONS.find((x) => x.kind === clue.kind)!;
        const note = FIELD_NOTES[clue.kind];
        return (
          <li key={id}>
            <div className={label}>
              No. {id} · tick {clue.tick} ·{" "}
              <button className="underline-offset-2 hover:underline" onClick={() => onSelect(clue.target)}>{name(clue.target)}</button>
            </div>
            <p className="mt-1 font-display text-sm italic opacity-60">&ldquo;{q.ask}&rdquo;</p>
            <div className="mt-1"><ClueView world={world} clue={clue} onSelect={onSelect} voiced={session.voices[id]} /></div>
            {note && (
              <details className="mt-2 text-xs opacity-70">
                <summary className="cursor-pointer text-gold">In real networks: {note.title}</summary>
                <p className="mt-1 leading-relaxed">{note.body}</p>
              </details>
            )}
          </li>
        );
      })}
    </ol>
  );
}
