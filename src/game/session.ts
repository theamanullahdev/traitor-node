import { accuse, investigate, type Clue, type ClueKind, type Difficulty, type RouterId, type World } from "@/engine/index.ts";

export type Mark = "trusted" | "suspect";

export interface CaseEntry {
  id: number;
  clue: Clue;
}

export interface Outcome {
  won: boolean;
  tick: number;
  score: number;
  rank: string;
}

/** Everything about one investigation that is not the simulation itself. */
export interface Session {
  difficulty: Difficulty;
  inquiriesLeft: number;
  accusationsLeft: number;
  casebook: CaseEntry[];
  marks: Record<RouterId, Mark>;
  exiled: RouterId[];
  /** AI-voiced wording of an answer, by casebook entry id. */
  voices: Record<number, string>;
  outcome: Outcome | null;
}

export function newSession(difficulty: Difficulty): Session {
  return {
    difficulty,
    inquiriesLeft: difficulty.inquiries,
    accusationsLeft: difficulty.accusations,
    casebook: [],
    marks: {},
    exiled: [],
    voices: {},
    outcome: null,
  };
}

export function ask(s: Session, world: World, kind: ClueKind, target: RouterId): Clue | null {
  if (s.outcome || s.inquiriesLeft <= 0 || s.exiled.includes(target)) return null;
  const clue = investigate(world, kind, target);
  s.inquiriesLeft--;
  s.casebook.unshift({ id: s.casebook.length + 1, clue });
  return clue;
}

export function toggleMark(s: Session, id: RouterId, mark: Mark): void {
  if (s.marks[id] === mark) delete s.marks[id];
  else s.marks[id] = mark;
}

/** Returns true if the accused was the traitor. */
export function accuseHoldfast(s: Session, world: World, id: RouterId): boolean {
  if (s.outcome || s.accusationsLeft <= 0) return false;
  s.accusationsLeft--;
  const caught = id === world.traitor.id;
  if (caught) {
    accuse(world, id);
    s.outcome = finish(s, world, true);
  } else {
    s.exiled.push(id);
    s.marks[id] = "trusted";
    if (s.accusationsLeft === 0) {
      accuse(world, id);
      s.outcome = finish(s, world, false);
    }
  }
  return caught;
}

const RANKS: [number, string][] = [
  [900, "Master of Whispers"],
  [700, "Spymaster"],
  [500, "Sworn Inquisitor"],
  [300, "Hedge Investigator"],
  [0, "Lucky Fool"],
];

function finish(s: Session, world: World, won: boolean): Outcome {
  const d = s.difficulty;
  const used = d.inquiries - s.inquiriesLeft;
  const wrong = s.exiled.length;
  const score = won ? Math.max(0, Math.round(1000 - (used / d.inquiries) * 400 - wrong * 200 - world.tick / 20)) : 0;
  const rank = won ? RANKS.find(([min]) => score >= min)![1] : "Exiled from court";
  return { won, tick: world.tick, score, rank };
}
