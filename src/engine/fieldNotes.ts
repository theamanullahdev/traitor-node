import type { ClueKind } from "./investigate.ts";

/**
 * "In real networks" notes shown under each clue in the casebook.
 * Owner: Fahad. Each note ties a game clue to the real networking idea behind it.
 * A clue with no note simply shows no note.
 */
export interface FieldNote {
  title: string;
  body: string;
}

export const FIELD_NOTES: Partial<Record<ClueKind, FieldNote>> = {};
