/**
 * Difficulty levels. Owner: Fahad (network tuning).
 * Each level sets how noisy the realm is and how many questions the player gets.
 *
 * Reference points from real networks:
 * - A healthy wired LAN loses well under 0.1% of packets. Busy Wi-Fi can lose 1% to 5%.
 * - Routes change when links flap or policies change, so some honest "detours" are normal.
 * - A smart attacker drops only a fraction of traffic, so it hides inside normal loss.
 */
export interface Difficulty {
  id: string;
  name: string;
  blurb: string;
  /** Questions the player may ask. */
  inquiries: number;
  /** Accusations before the game is lost. */
  accusations: number;
  /** Chance the traitor betrays each envoy it handles. */
  traitorRate: number;
  /** Chance an honest road loses an envoy (normal packet loss). */
  honestLoss: number;
  /** Chance an honest holdfast reroutes an envoy (normal route changes). */
  honestDetour: number;
}

export const DIFFICULTIES: Difficulty[] = [
  {
    id: "squire",
    name: "Squire",
    blurb: "A clumsy traitor on a clean wired network.",
    inquiries: 10,
    accusations: 3,
    traitorRate: 0.5, // drops half of what it carries: easy to see
    honestLoss: 0.005, // like a healthy LAN
    honestDetour: 0.01,
  },
  {
    id: "knight",
    name: "Knight",
    blurb: "A careful traitor. Some honest noise, like office Wi-Fi.",
    inquiries: 7,
    accusations: 2,
    traitorRate: 0.35,
    honestLoss: 0.02,
    honestDetour: 0.04,
  },
  {
    id: "spymaster",
    name: "Spymaster",
    blurb: "A patient traitor on a busy network. One accusation.",
    inquiries: 5,
    accusations: 1,
    traitorRate: 0.25,
    honestLoss: 0.03,
    honestDetour: 0.06,
  },
  {
    id: "nightmare",
    name: "Nightmare",
    blurb: "The traitor hides inside normal packet loss. Good luck.",
    inquiries: 4,
    accusations: 1,
    traitorRate: 0.15, // barely above the honest loss below
    honestLoss: 0.05, // congested Wi-Fi
    honestDetour: 0.08,
  },
];
