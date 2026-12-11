"use client";

import type { RouterId, World } from "@/engine/index.ts";
import type { Session } from "@/game/session";
import { Casebook } from "./Casebook";
import { Council } from "./Council";

interface Props {
  world: World;
  session: Session;
  tab: "case" | "rumours";
  setTab: (t: "case" | "rumours") => void;
  onSelect: (id: RouterId) => void;
}

export function Sidebar({ world, session, tab, setTab, onSelect }: Props) {
  const tabClass = (on: boolean) => `font-display text-2xl transition-opacity ${on ? "italic" : "opacity-35 hover:opacity-70"}`;
  return (
    <aside className="on-map order-4 px-5 pb-16 pt-6 lg:absolute lg:bottom-8 lg:right-10 lg:top-8 lg:flex lg:w-[23rem] lg:flex-col lg:p-0">
      <div className="flex items-baseline gap-5 lg:justify-end">
        <button className={tabClass(tab === "case")} onClick={() => setTab("case")}>
          Casebook <span className="text-sm not-italic opacity-50">{session.casebook.length}</span>
        </button>
        <button className={tabClass(tab === "rumours")} onClick={() => setTab("rumours")}>Rumours</button>
      </div>
      <div className="quiet-scroll mt-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
        {tab === "case" ? <Casebook world={world} session={session} onSelect={onSelect} /> : <Council world={world} onSelect={onSelect} />}
      </div>
    </aside>
  );
}
