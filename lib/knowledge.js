"use strict";

const { cleanText, tokens } = (() => {
  const memory = require("./memory");
  return { cleanText: memory.cleanText, tokens: (value) => String(value || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [] };
})();

function normalizeKnowledge(input = {}) {
  const title = cleanText(input.title, 160);
  const content = cleanText(input.content, 12000);
  const sourceUrl = cleanText(input.sourceUrl, 1000);
  const tags = Array.isArray(input.tags)
    ? [...new Set(input.tags.map((tag) => cleanText(tag, 32).toLowerCase()).filter(Boolean))].slice(0, 10)
    : [];
  if (!title || !content) throw Object.assign(new Error("Judul dan isi sumber pengetahuan wajib diisi."), { status: 400 });
  if (sourceUrl) {
    let parsed;
    try { parsed = new URL(sourceUrl); } catch { throw Object.assign(new Error("URL sumber tidak valid."), { status: 400 }); }
    if (parsed.protocol !== "https:") throw Object.assign(new Error("Sumber URL harus menggunakan HTTPS."), { status: 400 });
  }
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(api[_ -]?key|access[_ -]?token|password|secret)\s*[:=]/i.test(title + "\n" + content)) {
    throw Object.assign(new Error("Basis pengetahuan tidak boleh berisi kredensial atau rahasia."), { status: 400 });
  }
  return { title, content, sourceUrl, tags };
}

function rankKnowledge(records, query, limit = 5) {
  const queryTokens = [...new Set(tokens(query))];
  return (records || []).map((record) => {
    const haystack = (record.title + " " + record.content + " " + (record.tags || []).join(" ")).toLowerCase();
    const score = queryTokens.reduce((sum, token) => sum + (haystack.includes(token) ? 1 : 0), 0);
    return { record, score };
  }).filter((item) => !queryTokens.length || item.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.record.updated_at || 0) - new Date(a.record.updated_at || 0))
    .slice(0, limit).map(({ record }) => ({
      title: record.title, content: record.content.slice(0, 1800), sourceUrl: record.source_url || null,
    }));
}

module.exports = { normalizeKnowledge, rankKnowledge };
