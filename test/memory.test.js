const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeMemory, rankRecords } = require("../lib/memory");

test("memory validation accepts ordinary owner notes", () => {
  const value = normalizeMemory({ kind: "preference", title: "Bahasa", content: "Utamakan bahasa Indonesia.", tags: ["bahasa"] });
  assert.equal(value.kind, "preference");
  assert.deepEqual(value.tags, ["bahasa"]);
});

test("memory validation rejects credentials and empty records", () => {
  assert.throws(() => normalizeMemory({ title: "API", content: "api_key: secret" }), /kredensial/i);
  assert.throws(() => normalizeMemory({ title: "", content: "x" }), /wajib/i);
});

test("relevant memory ranks above unrelated memory", () => {
  const ranked = rankRecords([
    { title: "Fotografi", content: "Kamera Canon untuk belajar foto.", importance: 3 },
    { title: "Bahasa", content: "Belajar bahasa Inggris.", importance: 3 },
  ], "kamera Canon", 5);
  assert.equal(ranked[0].title, "Fotografi");
});
