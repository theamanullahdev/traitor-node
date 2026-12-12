import { NextResponse } from "next/server";
import { buildMessages, cleanLine, parseVoiceRequest } from "@/lib/voice/prompt";
import type { VoiceResponse } from "@/lib/voice/types";

/**
 * Turns an engine statement into an in-character line using a free OpenRouter model.
 * Env: OPENROUTER_API_KEY (required for AI lines), OPENROUTER_MODELS (optional, comma separated, tried in order).
 * With no key, or on any failure, it answers { line: null } and the game shows the scripted line.
 */
// Checked against openrouter.ai/api/v1/models on 13 Dec 2026. Free model ids change, so override with OPENROUTER_MODELS.
const DEFAULT_MODELS = "nvidia/nemotron-3-ultra-550b-a55b:free,nvidia/nemotron-3.5-super-vl:free,nvidia/nemotron-3.5-lightning:free";
const PER_MINUTE = 20;
const hits = new Map<string, { n: number; reset: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  return ++h.n > PER_MINUTE;
}

const reply = (body: VoiceResponse, status = 200) => NextResponse.json(body, { status });

export async function POST(req: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return reply({ line: null, reason: "no-key" });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) return reply({ line: null, reason: "rate" }, 429);

  const input = parseVoiceRequest(await req.json().catch(() => null));
  if (!input) return reply({ line: null, reason: "bad-input" }, 400);

  const models = (process.env.OPENROUTER_MODELS ?? DEFAULT_MODELS).split(",").map((m) => m.trim()).filter(Boolean);
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://traitor-node.vercel.app",
        "X-Title": "Traitor Node",
      },
      // `models` lets OpenRouter fall through to the next free model if one is busy.
      // Reasoning off: these models otherwise spend the token budget thinking and return no line.
      body: JSON.stringify({
        models,
        messages: buildMessages(input),
        max_tokens: 90,
        temperature: 0.9,
        reasoning: { enabled: false },
      }),
    });
    if (!res.ok) return reply({ line: null, reason: "failed" });
    const data = await res.json();
    return reply({ line: cleanLine(data?.choices?.[0]?.message?.content, input) });
  } catch {
    return reply({ line: null, reason: "failed" });
  }
}
