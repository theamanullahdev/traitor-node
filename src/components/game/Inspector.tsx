"use client";

import { useState } from "react";
import { routerName, type RouterEvidence, type RouterId, type World } from "@/engine/index.ts";

interface Props {
  world: World;
  evidence: Record<RouterId, RouterEvidence>;
  selected: RouterId | null;
  hint: boolean;
  onAccuse: (id: RouterId) => void;
  onClose: () => void;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function Inspector({ world, evidence, selected, hint, onAccuse, onClose }: Props) {
  const [confirming, setConfirming] = useState<RouterId | null>(null);
  if (!selected) return <HowToRead />;

  const router = world.routers.find((r) => r.id === selected)!;
  const house = world.houses.find((h) => h.id === router.house)!;
  const e = evidence[selected];

  return (
    <section className="on-map absolute bottom-48 left-10 top-[26%] flex w-[19rem] flex-col justify-end">
      <button onClick={onClose} className="mb-1 self-start text-[11px] uppercase tracking-[0.18em] opacity-40 hover:opacity-100">← all holdfasts</button>
      <h2 className="font-display text-4xl italic leading-none">{router.name}</h2>
      <p className="mb-3 mt-1 text-sm" style={{ color: house.color }}>{house.name}, &ldquo;{house.motto}&rdquo;</p>

      <Row label="Sent, never arrived" value={pct(e.ledgerGap)} loud={e.ledgerGap > 0.12} />
      <Row label="Impossible TTLs sent" value={String(world.ttlFlags[selected])} loud={world.ttlFlags[selected] > 5} />
      <Row label="Envoys led off course" value={String(e.detours)} loud={e.detours > 15} />
      <Row label="Failed routes through" value={`${e.failedThrough} / ${e.through}`} />

      <div className="mt-3 text-[11px] uppercase tracking-[0.18em] opacity-40">Ledger: claims sent → they got</div>
      {e.ledger.map((l) => {
        const gap = l.claimedSent ? (l.claimedSent - l.theyReceived) / l.claimedSent : 0;
        return (
          <div key={l.neighbor} className={`flex justify-between py-0.5 text-sm tabular-nums ${gap > 0.15 ? "text-ember" : "opacity-75"}`}>
            <span className="font-display">{routerName(world, l.neighbor)}</span>
            <span>{l.claimedSent} → {l.theyReceived}</span>
          </div>
        );
      })}

      {hint && (
        <div className="mt-3 flex items-center gap-3">
          <span className="text-[11px] uppercase tracking-[0.18em] opacity-40">Maester</span>
          <div className="h-px flex-1 bg-parchment/15">
            <div className="h-px bg-ember" style={{ width: pct(e.suspicion) }} />
          </div>
        </div>
      )}

      {!world.verdict && (
        <button
          className="mt-4 self-start font-display text-2xl italic text-ember decoration-1 underline-offset-8 hover:underline"
          onClick={() => (confirming === selected ? onAccuse(selected) : setConfirming(selected))}
        >
          {confirming === selected ? `Yes. Condemn ${router.name}.` : `Accuse ${router.name} →`}
        </button>
      )}
    </section>
  );
}

function Row({ label, value, loud }: { label: string; value: string; loud?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-parchment/10 py-1">
      <span className="text-sm opacity-60">{label}</span>
      <span className={`font-display text-xl tabular-nums ${loud ? "text-ember" : ""}`}>{value}</span>
    </div>
  );
}

function HowToRead() {
  return (
    <section className="on-map absolute left-10 top-[42%] w-[17rem] text-sm leading-relaxed">
      <p className="font-display text-2xl italic leading-snug">Click a holdfast to read its ledgers.</p>
      <p className="mt-3 opacity-60">You get one accusation. The traitor swallows envoys, leads them astray, or poisons them so a neighbour takes the blame. It also promises the swiftest roads, and it lies in council.</p>
    </section>
  );
}
