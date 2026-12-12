import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanLine, parseVoiceRequest } from "./prompt.ts";

const v = { speaker: "Ironmere", house: "House Vantor", motto: "We Carry the Word", loyal: true, fact: "Thornwick sends more envoys than arrive.", named: "Thornwick" };

test("keeps a good line and strips quotes", () => {
  assert.equal(cleanLine('"Mark me, Thornwick swallows our envoys."', v), "Mark me, Thornwick swallows our envoys.");
});

test("rejects a line that drops the named holdfast", () => {
  assert.equal(cleanLine("Someone is lying to us all.", v), null);
});

test("rejects junk input", () => {
  assert.equal(parseVoiceRequest({ ...v, fact: "x".repeat(500) }), null);
  assert.equal(parseVoiceRequest(null), null);
  assert.ok(parseVoiceRequest(v));
});
