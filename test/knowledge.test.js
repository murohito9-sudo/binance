const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeKnowledge, rankKnowledge } = require("../lib/knowledge");

test("knowledge source requires content and HTTPS URLs", () => {
  assert.equal(normalizeKnowledge({ title: "Catatan", content: "Isi materi." }).title, "Catatan");
  assert.throws(() => normalizeKnowledge({ title: "Sumber", content: "Isi", sourceUrl: "http://example.com" }), /HTTPS/);
});

test("knowledge retrieval ranks matching notes", () => {
  const results = rankKnowledge([
    { title: "Nahwu", content: "Pembahasan i'rab dan jumlah.", tags: [] },
    { title: "Fotografi", content: "Pencahayaan kamera.", tags: [] },
  ], "i'rab jumlah");
  assert.equal(results[0].title, "Nahwu");
});
