/**
 * Difficulty levels. Owner: Fahad (network tuning).
 * Each level sets how noisy the realm is and how many questions the player gets.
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
  /** Chance an honest road loses an envoy. */
  honestLoss: number;
  /** Chance an honest holdfast reroutes an envoy. */
  honestDetour: number;
}

export const DIFFICULTIES: Difficulty[] = [
  { id: "squire", name: "Squire", blurb: "A clumsy traitor and quiet roads.", inquiries: 10, accusations: 3, traitorRate: 0.5, honestLoss: 0.01, honestDetour: 0.02 },
  { id: "knight", name: "Knight", blurb: "A careful traitor. Some honest noise.", inquiries: 7, accusations: 2, traitorRate: 0.4, honestLoss: 0.02, honestDetour: 0.04 },
  { id: "spymaster", name: "Spymaster", blurb: "A patient traitor. One accusation.", inquiries: 5, accusations: 1, traitorRate: 0.3, honestLoss: 0.03, honestDetour: 0.05 },
];
