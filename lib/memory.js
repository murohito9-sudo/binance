"use strict";

const VALID_KINDS = new Set(["preference", "profile", "project", "goal", "fact", "correction"]);

function cleanText(value, maxLength) {
  return String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .trim()
    .slice(0, maxLength);
}

function containsCredential(value) {
  return /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(api[_ -]?key|access[_ -]?token|password|passwd|secret)\s*[:=]/i.test(String(value || ""));
}

function normalizeMemory(input = {}) {
  const kind = VALID_KINDS.has(input.kind) ? input.kind : "fact";
  const title = cleanText(input.title, 120);
  const content = cleanText(input.content, 1600);
  const tags = Array.isArray(input.tags)
    ? [...new Set(input.tags.map((tag) => cleanText(tag, 32).toLowerCase()).filter(Boolean))].slice(0, 8)
    : [];
  const importance = Math.max(1, Math.min(5, Number.parseInt(input.importance, 10) || 3));
  if (!title || !content) throw Object.assign(new Error("Judul dan isi memori wajib diisi."), { status: 400 });
  if (containsCredential(title + "\n" + content)) throw Object.assign(new Error("Memori tidak boleh berisi kredensial atau rahasia."), { status: 400 });
  return { kind, title, content, tags, importance };
}

function tokens(value) {
  return String(value || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
}

function rankRecords(records, query, limit = 8) {
  const queryTokens = [...new Set(tokens(query))];
  const scored = (records || []).map((record) => {
    const haystack = (String(record.title || "") + " " + String(record.content || "") + " " +
      (Array.isArray(record.tags) ? record.tags.join(" ") : String(record.tags || ""))).toLowerCase();
    const hits = queryTokens.reduce((sum, token) => sum + (haystack.includes(token) ? 1 : 0), 0);
    const importance = Math.max(1, Math.min(5, Number(record.importance) || 3));
    return { record, score: hits * 3 + importance * 0.15 };
  });
  scored.sort((a, b) => b.score - a.score || new Date(b.record.updated_at || b.record.created_at || 0) - new Date(a.record.updated_at || a.record.created_at || 0));
  return scored.filter((item) => !queryTokens.length || item.score > 0).slice(0, limit).map((item) => item.record);
}

function asPromptRecords(records) {
  return (records || []).map((record) => ({
    title: record.title,
    content: record.content,
    kind: record.kind,
  }));
}

module.exports = { normalizeMemory, rankRecords, asPromptRecords, cleanText, containsCredential, VALID_KINDS };
