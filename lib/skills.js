"use strict";

const SKILLS = [
  {
    id: "general",
    label: "Penalaran umum",
    description: "Menjawab pertanyaan umum dengan ketelitian dan kejelasan.",
    instructions: "Pahami tujuan pengguna sebelum menjawab. Pisahkan fakta, inferensi, dan saran. Berikan jawaban yang proporsional dan jelaskan keterbatasan informasi.",
    matches: () => true,
  },
  {
    id: "document",
    label: "Analisis dokumen",
    description: "Menganalisis dokumen dan lampiran yang diberikan pengguna.",
    instructions: "Utamakan isi dokumen yang diberikan. Bedakan kutipan, ringkasan, dan interpretasi. Jangan mengarang isi halaman atau dokumen yang tidak dapat dibaca. Sebutkan bila bagian sumber tidak tersedia.",
    matches: ({ prompt, attachmentCount }) => attachmentCount > 0 || /dokumen|berkas|file|pdf|lampiran|makalah|laporan/i.test(prompt),
  },
  {
    id: "research",
    label: "Riset dan verifikasi",
    description: "Menyusun jawaban berbasis sumber dan membandingkan informasi.",
    instructions: "Utamakan sumber primer dan sumber tepercaya. Periksa tanggal publikasi dan tanggal peristiwa secara terpisah untuk topik terkini. Berikan tautan sumber yang benar-benar tersedia. Jangan membuat referensi atau kutipan fiktif. Jika pencarian tidak tersedia, katakan demikian.",
    matches: ({ prompt }) => /riset|penelitian|referensi|sumber|jurnal|terbaru|terkini|hari ini|minggu ini|sekarang|berita/i.test(prompt),
  },
  {
    id: "binance-readonly",
    label: "Analisis data Binance baca-saja",
    description: "Menjelaskan data Spot dan indikator secara informatif tanpa transaksi.",
    instructions: "Gunakan hanya data baca-saja yang benar-benar diberikan aplikasi. Jangan menyatakan saldo atau harga terkini bila tidak ada data bertanggal. Jelaskan indikator sebagai informasi, bukan instruksi transaksi. Jangan membuat, mengubah, membatalkan, atau menyarankan eksekusi order, leverage, atau perpindahan aset. Jangan mengaku telah melakukan transaksi.",
    matches: ({ prompt }) => /binance|bitcoin|\bbtc\b|ethereum|\beth\b|kripto|crypto|spot|saldo aset|indikator teknikal/i.test(prompt),
  },
  {
    id: "coding",
    label: "Rekayasa perangkat lunak",
    description: "Membantu memahami, merancang, dan menguji perangkat lunak.",
    instructions: "Utamakan solusi yang dapat diuji. Jelaskan asumsi, dampak kompatibilitas, dan cara verifikasi. Jangan mengklaim test lulus bila tidak dijalankan.",
    matches: ({ prompt }) => /kode|coding|program|javascript|typescript|python|html|css|api|database|bug|error|repository|github/i.test(prompt),
  },
];

function selectSkills({ prompt = "", attachmentCount = 0 } = {}) {
  const context = { prompt: String(prompt).slice(0, 20000), attachmentCount: Math.max(0, Number(attachmentCount) || 0) };
  return SKILLS.filter((skill) => skill.matches(context)).map(({ matches, ...skill }) => skill);
}

function listSkills() {
  return SKILLS.map(({ id, label, description }) => ({ id, label, description }));
}

module.exports = { selectSkills, listSkills };
