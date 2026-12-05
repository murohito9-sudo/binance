"use strict";

function researchIntent(prompt) {
  return /riset|penelitian|referensi|sumber|jurnal|terbaru|terkini|hari ini|minggu ini|bulan ini|sekarang|berita|perkembangan terbaru|bandingkan informasi/i.test(String(prompt || ""));
}

function marketActionIntent(prompt) {
  return /binance|bitcoin|\bbtc\b|ethereum|\beth\b|altcoin|kripto|crypto|trading|jual|beli|buy|sell|entry|signal|sinyal|leverage/i.test(String(prompt || ""));
}

function isConfigured(env = process.env) {
  return Boolean(String(env.TAVILY_API_KEY || "").trim());
}

async function searchWeb(query, { apiKey = process.env.TAVILY_API_KEY, fetchImpl = fetch, timeoutMs = 9000 } = {}) {
  const cleanQuery = String(query || "").replace(/[\u0000-\u001F]/g, " ").trim().slice(0, 380);
  if (!cleanQuery) throw Object.assign(new Error("Kueri riset kosong."), { status: 400 });
  if (!apiKey) throw Object.assign(new Error("Pencarian web belum dikonfigurasi."), { status: 503 });
  if (marketActionIntent(cleanQuery)) throw Object.assign(new Error("Riset web otomatis tidak digunakan untuk permintaan transaksi atau sinyal aset kripto."), { status: 403 });
  const response = await fetchImpl("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: cleanQuery,
      search_depth: "basic",
      topic: /berita|hari ini|minggu ini|terbaru|terkini/i.test(cleanQuery) ? "news" : "general",
      max_results: 5,
      include_answer: false,
      include_raw_content: false,
      include_images: false,
      safe_search: true,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    const status = response.status === 429 ? 429 : response.status >= 500 ? 502 : 400;
    throw Object.assign(new Error("Pencarian web gagal dengan status " + response.status + "."), { status });
  }
  const payload = await response.json();
  const results = Array.isArray(payload.results) ? payload.results : [];
  return results.slice(0, 5).map((item) => {
    let url = "";
    try {
      const parsed = new URL(String(item.url || ""));
      if (["http:", "https:"].includes(parsed.protocol)) url = parsed.toString();
    } catch {}
    return {
      title: String(item.title || "Sumber tanpa judul").slice(0, 180),
      content: String(item.content || "").slice(0, 1600),
      sourceUrl: url,
      score: Number.isFinite(Number(item.score)) ? Number(item.score) : null,
      publishedDate: item.published_date ? String(item.published_date).slice(0, 40) : null,
    };
  }).filter((item) => item.sourceUrl && item.content);
}

function formatResearchContext(results) {
  return (results || []).map((item) => ({
    title: item.title + (item.publishedDate ? " (" + item.publishedDate + ")" : ""),
    content: item.content,
    sourceUrl: item.sourceUrl,
  }));
}

module.exports = { researchIntent, marketActionIntent, isConfigured, searchWeb, formatResearchContext };
