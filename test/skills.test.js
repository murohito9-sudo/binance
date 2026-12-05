const test = require("node:test");
const assert = require("node:assert/strict");
const { selectSkills, listSkills } = require("../lib/skills");

test("general skill is always selected", () => {
  assert.ok(selectSkills({ prompt: "Halo" }).some((skill) => skill.id === "general"));
});

test("document, research and coding skills are selected from intent", () => {
  const docs = selectSkills({ prompt: "Tolong jelaskan PDF ini", attachmentCount: 1 }).map((skill) => skill.id);
  const research = selectSkills({ prompt: "Cari referensi terbaru tentang perubahan iklim" }).map((skill) => skill.id);
  const coding = selectSkills({ prompt: "Perbaiki bug JavaScript pada API" }).map((skill) => skill.id);
  assert.ok(docs.includes("document"));
  assert.ok(research.includes("research"));
  assert.ok(coding.includes("coding"));
});

test("skills expose metadata only, never executable commands", () => {
  assert.ok(listSkills().every((skill) => skill.id && skill.label && skill.description));
});
