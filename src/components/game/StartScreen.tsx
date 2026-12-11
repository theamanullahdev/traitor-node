"use client";

import { DIFFICULTIES, type Difficulty } from "@/engine/index.ts";
import { label } from "../ui";

const STEPS = [
  ["Question the holdfasts", "Tap any holdfast and ask it something: audit its ledger, inspect its seals, ask whom it suspects, or follow a marked envoy through it. Every question costs one inquiry."],
  ["Build your case", "Answers land in your casebook. Loyal holdfasts point at what they really saw. The traitor lies and frames its neighbours. Mark who you trust and who you suspect."],
  ["Name the traitor", "Accuse when you are sure. A wrong accusation exiles a loyal holdfast and costs you. Fewer questions and a cleaner case earn a higher rank."],
];

export function StartScreen({ onStart }: { onStart: (d: Difficulty) => void }) {
  return (
    <main className="min-h-dvh px-6 py-10 md:px-[8vw] md:py-16">
      <div className={label}>Arioron Think 2026 · a game of networks and betrayal</div>
      <h1 className="mt-6 font-display text-[clamp(4rem,16vw,11rem)] leading-[0.82] tracking-tight">
        Traitor <span className="italic text-ember">Node</span>
      </h1>
      <p className="mt-8 max-w-2xl font-display text-xl leading-snug opacity-85 md:text-2xl">
        Twelve holdfasts pass the realm&apos;s envoys from hand to hand, the way routers pass packets. Houses swear pacts and break them. One holdfast has turned, and it is quietly betraying the envoys it carries.
      </p>
      <a href="#rank" className="mt-6 inline-block font-display text-2xl italic text-ember md:hidden">Choose your rank ↓</a>

      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {STEPS.map(([title, body], i) => (
          <li key={title}>
            <div className="font-display text-5xl italic text-ember/80">{String(i + 1).padStart(2, "0")}</div>
            <h2 className="mt-2 font-display text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed opacity-70">{body}</p>
          </li>
        ))}
      </ol>

      <div id="rank" className={`${label} mt-14 scroll-mt-6`}>Choose your rank to begin</div>
      <div className="mt-4 grid gap-x-10 gap-y-2 md:grid-cols-2 xl:grid-cols-4">
        {DIFFICULTIES.map((d) => (
          <button key={d.id} onClick={() => onStart(d)}
            className="group border-b border-parchment/15 py-4 text-left transition-colors hover:border-ember">
            <div className="font-display text-4xl group-hover:italic group-hover:text-ember">{d.name} →</div>
            <div className="mt-1 text-sm opacity-70">{d.blurb}</div>
            <div className={`${label} mt-2`}>{d.inquiries} questions · {d.accusations} accusation{d.accusations > 1 ? "s" : ""}</div>
          </button>
        ))}
      </div>
    </main>
  );
}
