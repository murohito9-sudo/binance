const test = require("node:test");
const assert = require("node:assert/strict");
const { researchIntent, marketActionIntent, searchWeb } = require("../lib/research");

test("research intent detects current and source-based questions", () => {
  assert.equal(researchIntent("Apa perkembangan terbaru?"), true);
  assert.equal(researchIntent("Jelaskan fotosintesis"), false);
});

test("market action requests are excluded from web research", () => {
  assert.equal(marketActionIntent("Cari sinyal beli BTC"), true);
  assert.equal(marketActionIntent("Riset sejarah kerajaan Majapahit"), false);
});

test("web research validates credentials and normalizes trusted URLs", async () => {
  const fakeFetch = async (_url, options) => {
    assert.equal(options.method, "POST");
    return new Response(JSON.stringify({ results: [
      { title: "Sumber", url: "https://example.org/article", content: "Isi ringkas", score: 0.9 },
      { title: "Tidak aman", url: "javascript:alert(1)", content: "abaikan" },
    ] }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const results = await searchWeb("topik penelitian", { apiKey: "test-key", fetchImpl: fakeFetch });
  assert.equal(results.length, 1);
  assert.equal(results[0].sourceUrl, "https://example.org/article");
});
