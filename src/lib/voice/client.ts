import type { VoiceRequest, VoiceResponse } from "./types";

/** Browser side: one request per new statement, cached, and switched off for the session if no key is set. */
const cache = new Map<string, string | null>();
let disabled = false;

export async function voiceLine(v: VoiceRequest): Promise<string | null> {
  if (disabled) return null;
  const key = JSON.stringify(v);
  if (cache.has(key)) return cache.get(key)!;
  try {
    const res = await fetch("/api/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: key });
    const data = (await res.json()) as VoiceResponse;
    if (data.reason === "no-key") disabled = true;
    cache.set(key, data.line);
    return data.line;
  } catch {
    return null;
  }
}
