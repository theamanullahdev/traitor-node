import type { VoiceRequest } from "./types";

/** Kept short on purpose: fewer tokens per call on free models. */
const SYSTEM =
  "You voice a holdfast (a castle that relays messengers) in an original dark fantasy game. " +
  "Rewrite the statement as ONE in-character line, at most 25 words. " +
  "Keep every fact and every name exactly as given. " +
  "If the speaker is a traitor it is lying: sound sincere, a little too eager. " +
  "Output only the line. No quotes, no stage directions, no names from existing books or shows.";

export function buildMessages(v: VoiceRequest) {
  return [
    { role: "system", content: SYSTEM },
    {
      role: "user",
      content: `Speaker: ${v.speaker} of ${v.house} ("${v.motto}"). ${v.loyal ? "Loyal." : "Traitor."}\nStatement: ${v.fact}`,
    },
  ];
}

/** Accept the model's line only if it is short, single-line, and keeps the named holdfast. */
export function cleanLine(text: unknown, v: VoiceRequest): string | null {
  if (typeof text !== "string") return null;
  const line = text.split("\n").map((s) => s.trim()).find(Boolean)?.replace(/^["'“”]+|["'“”]+$/g, "").trim();
  if (!line || line.length > 220) return null;
  if (v.named && !line.toLowerCase().includes(v.named.toLowerCase())) return null;
  return line;
}

const str = (x: unknown, max: number) => typeof x === "string" && x.length > 0 && x.length <= max;

export function parseVoiceRequest(x: unknown): VoiceRequest | null {
  const v = x as Partial<VoiceRequest> | null;
  if (!v || !str(v.speaker, 40) || !str(v.house, 40) || !str(v.motto, 60) || !str(v.fact, 200) || typeof v.loyal !== "boolean") return null;
  if (v.named !== undefined && !str(v.named, 40)) return null;
  return { speaker: v.speaker!, house: v.house!, motto: v.motto!, loyal: v.loyal, fact: v.fact!, named: v.named };
}
