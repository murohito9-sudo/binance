const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateAnswer } = require("../lib/evaluation");

test("evaluation reports structural flags honestly", () => {
  const result = evaluateAnswer({ prompt: "Tolong jelaskan ini", answer: "Jawabannya jelas karena ada dua alasan utama yang mendukung penjelasan ini.", skillIds: ["general"] });
  assert.equal(result.checks.nonEmpty, true);
  assert.equal(result.reviewRecommended, false);
  assert.match(result.note, /bukan penilaian kebenaran/i);
});

test("evaluation flags missing citations when search context was used", () => {
  const result = evaluateAnswer({ prompt: "Riset perkembangan terbaru", answer: "Ini ringkasannya.", researchUsed: true, skillIds: ["research"] });
  assert.ok(result.flags.includes("research_sources_not_cited_in_answer"));
});
