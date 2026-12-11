import type { RouterId, World } from "@/engine/index.ts";
import type { Session } from "./session";

/** One line of guidance that changes with what the player has done so far. */
export function coachLine(s: Session, world: World, selected: RouterId | null): string {
  const name = (id: RouterId) => world.routers.find((r) => r.id === id)!.name;
  const lastExiled = s.exiled[s.exiled.length - 1];

  if (lastExiled && s.casebook.length > 0 && s.accusationsLeft > 0) {
    return `${name(lastExiled)} was loyal. ${s.accusationsLeft} accusation${s.accusationsLeft === 1 ? "" : "s"} left. Look again.`;
  }
  if (s.inquiriesLeft === 0) return "No questions left. Name the traitor.";
  if (s.casebook.length === 0) {
    return selected ? `Pick a question. Each one spends one of your ${s.inquiriesLeft} inquiries.` : "Tap a holdfast on the map to question it.";
  }
  if (s.casebook.length < 3) return "Answers land in your casebook. Mark holdfasts you trust or suspect.";
  return "Cross-check. Loyal holdfasts point at real evidence. The traitor lies.";
}
