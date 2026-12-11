"use client";

import { routerName, type World } from "@/engine/index.ts";
import type { Session } from "@/game/session";
import { label } from "../ui";

const MODE_TEXT = {
  drop: "swallowed envoys and swore it passed them on",
  redirect: "led envoys down the wrong roads",
  tamper: "broke envoys' seals so they died one hop later, framing a neighbour",
} as const;

interface Props {
  world: World;
  session: Session;
  onAgain: () => void;
  onMenu: () => void;
}

export function EndScreen({ world, session, onAgain, onMenu }: Props) {
  const o = session.outcome!;
  const traitor = routerName(world, world.traitor.id);
  const d = session.difficulty;

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-center overflow-y-auto bg-night/90 px-6 py-10 backdrop-blur-sm md:px-[10vw]">
      <div className={label}>{d.name} · tick {o.tick}</div>
      <h2 className={`mt-4 font-display text-[clamp(3.5rem,12vw,10rem)] italic leading-[0.85] ${o.won ? "text-gold" : "text-ember"}`}>
        {o.won ? "Unmasked." : "The realm falls."}
      </h2>
      <p className="mt-6 max-w-2xl font-display text-xl leading-snug opacity-85 md:text-2xl">
        {traitor} {MODE_TEXT[world.traitor.mode]}.
        {session.exiled.length > 0 && ` You exiled ${session.exiled.map((id) => routerName(world, id)).join(" and ")}, who ${session.exiled.length > 1 ? "were" : "was"} loyal.`}
      </p>

      <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
        <Stat value={o.won ? String(o.score) : "0"} name="score" big />
        <Stat value={o.rank} name="rank" />
        <Stat value={`${d.inquiries - session.inquiriesLeft} / ${d.inquiries}`} name="questions used" />
        <Stat value={String(session.exiled.length)} name="wrong accusations" />
      </dl>

      <div className="mt-12 flex flex-wrap gap-8">
        <button onClick={onAgain} className="font-display text-2xl italic text-gold hover:underline">Another realm →</button>
        <button onClick={onMenu} className="font-display text-2xl italic opacity-60 hover:opacity-100">Change rank</button>
      </div>
    </div>
  );
}

function Stat({ value, name, big }: { value: string; name: string; big?: boolean }) {
  return (
    <div>
      <dd className={`font-display leading-none ${big ? "text-6xl" : "text-3xl"}`}>{value}</dd>
      <dt className={`${label} mt-2`}>{name}</dt>
    </div>
  );
}
