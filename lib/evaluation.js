"use strict";

function evaluateAnswer({ prompt = "", answer = "", researchUsed = false, skillIds = [] } = {}) {
  const text = String(answer || "").trim();
  const questionWords = String(prompt || "").trim().split(/\s+/).filter(Boolean).length;
  const answerWords = text.split(/\s+/).filter(Boolean).length;
  const checks = {
    nonEmpty: text.length > 0,
    hasSubstance: answerWords >= (questionWords > 12 ? 35 : 8),
    sourceContextProvided: !researchUsed || /https?:\/\//i.test(text),
    skillSelected: Array.isArray(skillIds) && skillIds.length > 0,
  };
  const flags = [];
  if (!checks.nonEmpty) flags.push("empty_answer");
  if (!checks.hasSubstance) flags.push("possibly_too_brief");
  if (!checks.sourceContextProvided) flags.push("research_sources_not_cited_in_answer");
  return {
    checks,
    flags,
    reviewRecommended: flags.length > 0,
    note: "Pemeriksaan otomatis bersifat struktural; bukan penilaian kebenaran atau kualitas penalaran secara menyeluruh.",
  };
}

module.exports = { evaluateAnswer };
