const {
  ChatbotIntent,
  ChatbotFaq,
  HasilKompetensi,
  HasilTes,
  TesKemampuan,
  JalurBelajar,
  DetailJalurBelajar,
  Materi,
  Portofolio,
  PenilaianPortofolio,
  RiwayatProgress,
  Skill,
  TargetSkill,
} = require('../models');
const { getStatusLabel } = require('./competencyService');

function parseKeywords(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((k) => String(k).toLowerCase().trim());
  } catch {
    // Fallback comma/space separated
  }
  return String(raw)
    .toLowerCase()
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function matchIntent(messageLower, intents) {
  let bestIntent = null;
  let bestScore = 0;

  for (const intent of intents) {
    const keywords = parseKeywords(intent.kata_kunci);
    let score = 0;
    for (const kw of keywords) {
      if (messageLower.includes(kw)) {
        score += kw.split(/\s+/).length >= 2 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  return bestScore > 0 ? bestIntent : null;
}

function matchFaq(messageLower, faqs) {
  const tokens = messageLower
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  let bestFaq = null;
  let bestScore = 0;

  for (const faq of faqs) {
    const haystack = `${faq.pertanyaan} ${faq.kata_kunci || ''}`.toLowerCase();
    let score = 0;
    if (messageLower.includes(faq.pertanyaan.toLowerCase().replace(/\?/g, ''))) {
      score += 10;
    }
    for (const tok of tokens) {
      if (haystack.includes(tok)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestFaq = faq;
    }
  }

  return bestScore >= 2 ? bestFaq : null;
}

async function handleSkillGap(mahasiswaId) {
  const [kompetensi, targets] = await Promise.all([
    HasilKompetensi.findAll({
      where: { mahasiswa_id: mahasiswaId },
      include: [{ model: Skill, as: 'skill' }],
      order: [['gap_skor', 'DESC']],
    }),
    TargetSkill.findAll({
      where: { mahasiswa_id: mahasiswaId, status: 'aktif' },
      include: [{ model: Skill, as: 'skill' }],
    }),
  ]);

  const needingImprovement = kompetensi.filter((k) => Number(k.gap_skor) > 0);
  if (needingImprovement.length === 0 && targets.length === 0) {
    return 'Anda belum menetapkan target kompetensi. Silakan buka menu Eksplorasi Skill untuk memilih skill target Anda terlebih dahulu.';
  }
  if (needingImprovement.length === 0) {
    return 'Kabar baik! Semua target kompetensi yang sudah dievaluasi telah memenuhi atau melampaui target skor Anda.';
  }

  const lines = needingImprovement.slice(0, 5).map(
    (k, i) =>
      `${i + 1}. **${k.skill?.nama_skill}** — Skor saat ini: ${Number(k.skor_akhir)} / Target: ${Number(k.target_skor)} (Gap: ${Number(k.gap_skor)} poin, Status: ${getStatusLabel(k.status_kompetensi)})`
  );

  return `Berdasarkan data kompetensi Anda saat ini, skill yang masih perlu ditingkatkan adalah:\n${lines.join('\n')}`;
}

async function handleLastTest(mahasiswaId) {
  const latest = await HasilTes.findOne({
    where: { mahasiswa_id: mahasiswaId, status: 'selesai' },
    include: [{ model: TesKemampuan, as: 'tes' }],
    order: [['waktu_selesai', 'DESC']],
  });

  if (!latest) {
    return 'Anda belum menyelesaikan Tes Kemampuan apa pun. Buka menu **Tes Kemampuan** untuk memulai pemetaan kompetensi awal Anda.';
  }

  const statusLulus = Number(latest.skor_total) >= Number(latest.tes?.passing_score || 70)
    ? 'Memenuhi batas kelulusan'
    : 'Belum mencapai passing score';

  return `Hasil tes terakhir Anda:\n- **Tes:** ${latest.tes?.judul}\n- **Skor:** ${Number(latest.skor_total)} (${latest.jumlah_benar} benar dari ${latest.jumlah_soal} soal)\n- **Status:** ${statusLulus} (passing score: ${Number(latest.tes?.passing_score || 70)})`;
}

async function handleRecommendedMaterials(mahasiswaId) {
  const jalur = await JalurBelajar.findOne({
    where: { mahasiswa_id: mahasiswaId, status: 'aktif' },
    order: [['versi', 'DESC']],
    include: [
      {
        model: DetailJalurBelajar,
        as: 'detailList',
        include: [
          { model: Materi, as: 'materi' },
          { model: Skill, as: 'skill' },
        ],
      },
    ],
  });

  const pending = (jalur?.detailList || [])
    .filter((d) => d.status_materi !== 'selesai' && d.status_materi !== 'dilewati')
    .sort((a, b) => a.urutan - b.urutan)
    .slice(0, 4);

  if (pending.length === 0) {
    return 'Saat ini belum ada materi prioritas yang tertunda di jalur belajar Anda. Coba tambah target skill baru atau ikuti tes untuk memperbarui rekomendasi materi.';
  }

  const lines = pending.map(
    (d, idx) =>
      `${idx + 1}. **${d.materi?.judul}** (${d.skill?.nama_skill}, tingkat ${d.tingkat_kesulitan}) — ${d.alasan_rekomendasi}`
  );
  return `Berikut materi prioritas yang disarankan untuk Anda pelajari sekarang:\n${lines.join('\n')}`;
}

async function handleSkillProgress(mahasiswaId) {
  const [kompetensi, riwayat] = await Promise.all([
    HasilKompetensi.findAll({
      where: { mahasiswa_id: mahasiswaId },
      include: [{ model: Skill, as: 'skill' }],
      order: [['skor_akhir', 'DESC']],
    }),
    RiwayatProgress.findAll({
      where: { mahasiswa_id: mahasiswaId },
      include: [{ model: Skill, as: 'skill' }],
      order: [['dicatat_pada', 'DESC']],
      limit: 3,
    }),
  ]);

  if (kompetensi.length === 0) {
    return 'Belum ada catatan perkembangan kompetensi Anda. Mulai dengan mengikuti Tes Kemampuan atau Kuis.';
  }

  const avg = Math.round((kompetensi.reduce((a, b) => a + Number(b.skor_akhir), 0) / kompetensi.length) * 100) / 100;
  const top = kompetensi[0];
  const recentLines = riwayat.map(
    (r) => `- ${r.skill?.nama_skill}: skor ${Number(r.skor_akhir)} (${r.sumber_evaluasi})`
  );

  return `Ringkasan perkembangan kemampuan Anda:\n- **Rata-rata skor kompetensi:** ${avg} dari ${kompetensi.length} skill terpantau\n- **Kompetensi tertinggi:** ${top.skill?.nama_skill} (${Number(top.skor_akhir)} — ${getStatusLabel(top.status_kompetensi)})\n- **Aktivitas evaluasi terbaru:**\n${recentLines.join('\n') || '- Belum ada riwayat'}`;
}

async function handlePortfolioStatus(mahasiswaId) {
  const portfolios = await Portofolio.findAll({
    where: { mahasiswa_id: mahasiswaId },
    include: [
      { model: Skill, as: 'skill' },
      { model: PenilaianPortofolio, as: 'penilaianList' },
    ],
    order: [['tanggal_unggah', 'DESC']],
  });

  if (portfolios.length === 0) {
    return 'Anda belum mengunggah portofolio karya. Buka menu **Portofolio** untuk mengunggah file atau tautan proyek Anda.';
  }

  const lines = portfolios.slice(0, 5).map((p) => {
    const finalScore = Number(p.skor_akhir || p.skor_sistem || 0);
    return `- **${p.judul}** (${p.skill?.nama_skill}) → Dinilai otomatis sistem (Skor: ${finalScore}, Status: ${p.status_penilaian.replace(/_/g, ' ')})`;
  });

  return `Status portofolio Anda (${portfolios.length} karya):\n${lines.join('\n')}`;
}

async function handleLearningPath(mahasiswaId) {
  const jalur = await JalurBelajar.findOne({
    where: { mahasiswa_id: mahasiswaId, status: 'aktif' },
    order: [['versi', 'DESC']],
    include: [
      {
        model: DetailJalurBelajar,
        as: 'detailList',
        include: [
          { model: Materi, as: 'materi' },
          { model: Skill, as: 'skill' },
        ],
      },
    ],
  });

  if (!jalur) {
    return 'Anda belum memiliki jalur belajar aktif. Tambahkan target skill di menu **Eksplorasi Skill** agar sistem menyusun jalur belajar adaptif Anda.';
  }

  const items = (jalur.detailList || []).sort((a, b) => a.urutan - b.urutan);
  const selesai = items.filter((d) => d.status_materi === 'selesai').length;
  const preview = items.slice(0, 5).map(
    (d) => `${d.urutan}. ${d.materi?.judul} [${d.skill?.nama_skill}] — Status: ${d.status_materi.replace(/_/g, ' ')}`
  );

  return `**${jalur.judul}** (Progres: ${selesai}/${items.length} materi selesai)\n${jalur.ringkasan}\n\nUrutan belajar Anda:\n${preview.join('\n') || 'Semua target telah tercapai.'}`;
}

async function generateSkillBotReply({ user, mahasiswaId, message }) {
  const messageLower = String(message || '').toLowerCase().trim();

  const [intents, faqs] = await Promise.all([
    ChatbotIntent.findAll({ where: { is_active: true }, order: [['prioritas', 'ASC']] }),
    ChatbotFaq.findAll({ where: { is_active: true } }),
  ]);

  const matchedIntent = matchIntent(messageLower, intents);
  let reply = '';
  let resolvedIntentId = matchedIntent ? matchedIntent.id : null;

  if (matchedIntent && mahasiswaId) {
    switch (matchedIntent.handler_key) {
      case 'SKILL_GAP':
        reply = await handleSkillGap(mahasiswaId);
        break;
      case 'LAST_TEST':
        reply = await handleLastTest(mahasiswaId);
        break;
      case 'RECOMMENDED_MATERIALS':
        reply = await handleRecommendedMaterials(mahasiswaId);
        break;
      case 'SKILL_PROGRESS':
        reply = await handleSkillProgress(mahasiswaId);
        break;
      case 'PORTFOLIO_STATUS':
        reply = await handlePortfolioStatus(mahasiswaId);
        break;
      case 'LEARNING_PATH':
        reply = await handleLearningPath(mahasiswaId);
        break;
      case 'FAQ_MATCH': {
        const faq = matchFaq(messageLower, faqs);
        reply = faq
          ? `${faq.jawaban}`
          : 'Berikut topik yang dapat Anda tanyakan ke SkillBot: skill yang perlu ditingkatkan, hasil tes terakhir, rekomendasi materi, perkembangan kemampuan, status portofolio, jalur belajar, atau perbedaan skill dasar dan lanjutan.';
        break;
      }
      default:
        reply = '';
    }
  }

  if (!reply) {
    const faq = matchFaq(messageLower, faqs);
    if (faq) {
      reply = faq.jawaban;
      resolvedIntentId = faq.intent_id || resolvedIntentId;
    } else {
      const greeting = user?.nama_lengkap ? `Halo ${user.nama_lengkap}! ` : '';
      reply = `${greeting}Saya **SkillBot**, asisten kompetensi Anda. Anda bisa menanyakan:\n- "Skill apa yang masih perlu saya tingkatkan?"\n- "Berapa hasil tes terakhir saya?"\n- "Materi apa yang sebaiknya saya pelajari?"\n- "Bagaimana perkembangan kemampuan saya?"\n- "Apakah portofolio saya sudah dinilai?"\n- "Apa rekomendasi jalur belajar saya?"\n- "Apa perbedaan skill dasar dan lanjutan?"`;
    }
  }

  return {
    reply,
    intentId: resolvedIntentId,
    intentName: matchedIntent?.nama_intent || null,
  };
}

module.exports = { generateSkillBotReply };
