/** What the browser sends to /api/voice. The engine decides every fact; the AI only words it. */
export interface VoiceRequest {
  speaker: string;
  house: string;
  motto: string;
  loyal: boolean;
  /** The statement the engine produced. The AI must keep its meaning. */
  fact: string;
  /** A holdfast named in the fact. The AI line must still contain it. */
  named?: string;
}

export interface VoiceResponse {
  line: string | null;
  reason?: "no-key" | "rate" | "bad-input" | "failed";
}
