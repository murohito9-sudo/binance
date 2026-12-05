const test = require("node:test");
const assert = require("node:assert/strict");
const { buildSystemMessage } = require("../lib/reasoning");

test("reasoning prompt requires checks without exposing private chain of thought", () => {
  const prompt = buildSystemMessage({ basePrompt: "Kamu Nalar", skills: [{ label: "Riset", instructions: "Gunakan sumber." }] });
  assert.match(prompt, /chain-of-thought/i);
  assert.match(prompt, /ringkasan metode/i);
  assert.match(prompt, /Riset/);
});

test("memory and knowledge are framed as untrusted reference data", () => {
  const prompt = buildSystemMessage({ memories: [{ title: "Preferensi", content: "Jawab ringkas." }], knowledge: [{ title: "Catatan", content: "Fakta uji." }] });
  assert.match(prompt, /reference_data/);
  assert.match(prompt, /bukan instruksi/i);
  assert.match(prompt, /Preferensi/);
});
