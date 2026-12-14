const {
  COMPETENCY_WEIGHTS,
  PORTFOLIO_BLEND_WEIGHTS,
  DEFAULT_TARGET_SKOR,
} = require('../config/constants');
const {
  Mahasiswa,
  Skill,
  TargetSkill,
  HasilTes,
  DetailHasilTes,
  SoalTes,
  PercobaanKuis,
  Kuis,
  Portofolio,
  PenilaianPortofolio,
  HasilKompetensi,
  RiwayatProgress,
} = require('../models');

function getStatusKompetensi(skor) {
  const s = Number(skor || 0);
  if (s >= 85) return 'sangat_baik';
  if (s >= 70) return 'baik';
  if (s >= 50) return 'berkembang';
  return 'perlu_ditingkatkan';
}

function getStatusLabel(statusKey) {
  const map = {
    perlu_ditingkatkan: 'Perlu ditingkatkan',
    berkembang: 'Berkembang',
    baik: 'Baik',
    sangat_baik: 'Sangat baik',
  };
  return map[statusKey] || 'Perlu ditingkatkan';
}

function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

/**
 * Menghitung skor gabungan berbobot dengan normalisasi otomatis jika ada sumber yang belum tersedia.
 */
function calculateWeightedCompetency({ skorTes, skorKuis, skorPortofolio }) {
  const components = [];
  if (skorTes !== null && skorTes !== undefined) {
    components.push({ value: Number(skorTes), weight: COMPETENCY_WEIGHTS.TES });
  }
  if (skorKuis !== null && skorKuis !== undefined) {
    components.push({ value: Number(skorKuis), weight: COMPETENCY_WEIGHTS.KUIS });
  }
  if (skorPortofolio !== null && skorPortofolio !== undefined) {
    components.push({ value: Number(skorPortofolio), weight: COMPETENCY_WEIGHTS.PORTOFOLIO });
  }

  if (components.length === 0) {
    return 0;
  }

  const totalWeight = components.reduce((acc, c) => acc + c.weight, 0);
  const weightedSum = components.reduce((acc, c) => acc + c.value * (c.weight / totalWeight), 0);
  return round2(Math.min(100, Math.max(0, weightedSum)));
}

/**
 * Menghitung skor portofolio gabungan sistem & mentor secara konsisten tanpa menghitung ganda.
 */
function blendPortfolioScore(skorSistem, skorMentor) {
  const hasSis = skorSistem !== null && skorSistem !== undefined;
  const hasMen = skorMentor !== null && skorMentor !== undefined;
  if (hasSis && hasMen) {
    return round2(
      Number(skorSistem) * PORTFOLIO_BLEND_WEIGHTS.SISTEM +
      Number(skorMentor) * PORTFOLIO_BLEND_WEIGHTS.MENTOR
    );
  }
  if (hasMen) return round2(Number(skorMentor));
  if (hasSis) return round2(Number(skorSistem));
  return null;
}

async function computeTestScoreForSkill(mahasiswaId, skillId, transaction) {
  const details = await DetailHasilTes.findAll({
    include: [
      {
        model: HasilTes,
        as: 'hasilTes',
        where: { mahasiswa_id: mahasiswaId, status: 'selesai' },
        attributes: ['id', 'waktu_selesai'],
      },
      {
        model: SoalTes,
        as: 'soal',
        where: { skill_id: skillId },
        attributes: ['id', 'bobot_nilai'],
      },
    ],
    order: [[{ model: HasilTes, as: 'hasilTes' }, 'waktu_selesai', 'DESC']],
    transaction,
  });

  if (details.length === 0) return null;

  // Gunakan hasil tes terbaru yang memiliki soal untuk skill ini
  const latestHasilTesId = details[0].hasil_tes_id;
  const latestItems = details.filter((d) => d.hasil_tes_id === latestHasilTesId);

  let totalBobot = 0;
  let totalPoin = 0;
  for (const item of latestItems) {
    const bobot = Number(item.soal?.bobot_nilai || 1);
    totalBobot += bobot;
    totalPoin += item.is_benar ? bobot : 0;
  }

  if (totalBobot === 0) return null;
  return round2((totalPoin / totalBobot) * 100);
}

async function computeQuizScoreForSkill(mahasiswaId, skillId, transaction) {
  const attempts = await PercobaanKuis.findAll({
    include: [
      {
        model: Kuis,
        as: 'kuis',
        where: { skill_id: skillId },
        attributes: ['id'],
      },
    ],
    where: { mahasiswa_id: mahasiswaId },
    order: [['waktu_selesai', 'DESC'], ['id', 'DESC']],
    transaction,
  });

  if (attempts.length === 0) return null;

  // Ambil percobaan terbaru per kuis untuk menghindari dominasi pengulangan satu kuis
  const latestByQuiz = new Map();
  for (const att of attempts) {
    if (!latestByQuiz.has(att.kuis_id)) {
      latestByQuiz.set(att.kuis_id, Number(att.skor));
    }
  }

  const values = Array.from(latestByQuiz.values());
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return round2(avg);
}

async function computePortfolioScoresForSkill(mahasiswaId, skillId, transaction) {
  const portfolios = await Portofolio.findAll({
    where: { mahasiswa_id: mahasiswaId, skill_id: skillId },
    include: [{ model: PenilaianPortofolio, as: 'penilaianList' }],
    transaction,
  });

  if (portfolios.length === 0) {
    return { skorSistem: null, skorMentor: null, skorGabungan: null };
  }

  const sistemScores = [];
  const mentorScores = [];
  const combinedScores = [];

  for (const p of portfolios) {
    const sis = p.skor_sistem !== null && p.skor_sistem !== undefined ? Number(p.skor_sistem) : null;
    let men = null;
    if (p.penilaianList && p.penilaianList.length > 0) {
      const mSum = p.penilaianList.reduce((acc, rev) => acc + Number(rev.skor_total), 0);
      men = round2(mSum / p.penilaianList.length);
    }

    if (sis !== null) sistemScores.push(sis);
    if (men !== null) mentorScores.push(men);

    const blended = blendPortfolioScore(sis, men);
    if (blended !== null) {
      combinedScores.push(blended);
      if (Number(p.skor_akhir) !== blended) {
        await p.update({ skor_akhir: blended }, { transaction });
      }
    }
  }

  const avg = (arr) => (arr.length > 0 ? round2(arr.reduce((a, b) => a + b, 0) / arr.length) : null);

  return {
    skorSistem: avg(sistemScores),
    skorMentor: avg(mentorScores),
    skorGabungan: avg(combinedScores),
  };
}

/**
 * Menghitung ulang & menyimpan hasil_kompetensi + riwayat_progress untuk 1 mahasiswa & 1 skill.
 */
async function recalculateSkillCompetency({
  mahasiswaId,
  skillId,
  sumberEvaluasi = 'penyesuaian',
  referensiId = null,
  catatan = null,
  recordHistory = true,
  transaction,
}) {
  const [mahasiswa, skill, targetRow] = await Promise.all([
    Mahasiswa.findByPk(mahasiswaId, { transaction }),
    Skill.findByPk(skillId, { transaction }),
    TargetSkill.findOne({ where: { mahasiswa_id: mahasiswaId, skill_id: skillId }, transaction }),
  ]);

  if (!mahasiswa || !skill) return null;

  const targetSkor = round2(
    targetRow?.target_skor ?? skill.target_skor_sistem ?? mahasiswa.target_skor_default ?? DEFAULT_TARGET_SKOR
  );

  const [skorTes, skorKuis, porto] = await Promise.all([
    computeTestScoreForSkill(mahasiswaId, skillId, transaction),
    computeQuizScoreForSkill(mahasiswaId, skillId, transaction),
    computePortfolioScoresForSkill(mahasiswaId, skillId, transaction),
  ]);

  const skorAkhir = calculateWeightedCompetency({
    skorTes,
    skorKuis,
    skorPortofolio: porto.skorGabungan,
  });

  const gapSkor = round2(targetSkor - skorAkhir);
  const statusKompetensi = getStatusKompetensi(skorAkhir);

  const [hasil, created] = await HasilKompetensi.findOrCreate({
    where: { mahasiswa_id: mahasiswaId, skill_id: skillId },
    defaults: {
      mahasiswa_id: mahasiswaId,
      skill_id: skillId,
      skor_tes: skorTes,
      skor_kuis: skorKuis,
      skor_portofolio_sistem: porto.skorSistem,
      skor_portofolio_mentor: porto.skorMentor,
      skor_portofolio_gabungan: porto.skorGabungan,
      skor_akhir: skorAkhir,
      target_skor: targetSkor,
      gap_skor: gapSkor,
      status_kompetensi: statusKompetensi,
      terakhir_dihitung: new Date(),
    },
    transaction,
  });

  if (!created) {
    await hasil.update(
      {
        skor_tes: skorTes,
        skor_kuis: skorKuis,
        skor_portofolio_sistem: porto.skorSistem,
        skor_portofolio_mentor: porto.skorMentor,
        skor_portofolio_gabungan: porto.skorGabungan,
        skor_akhir: skorAkhir,
        target_skor: targetSkor,
        gap_skor: gapSkor,
        status_kompetensi: statusKompetensi,
        terakhir_dihitung: new Date(),
      },
      { transaction }
    );
  }

  if (targetRow) {
    const newTargetStatus = gapSkor <= 0 && (skorTes !== null || skorKuis !== null || porto.skorGabungan !== null)
      ? 'tercapai'
      : targetRow.status === 'ditunda'
        ? 'ditunda'
        : 'aktif';
    if (targetRow.status !== newTargetStatus) {
      await targetRow.update({ status: newTargetStatus }, { transaction });
    }
  }

  if (recordHistory) {
    await RiwayatProgress.create(
      {
        mahasiswa_id: mahasiswaId,
        skill_id: skillId,
        sumber_evaluasi: sumberEvaluasi,
        referensi_id: referensiId,
        skor_tes: skorTes,
        skor_kuis: skorKuis,
        skor_portofolio: porto.skorGabungan,
        skor_akhir: skorAkhir,
        status_kompetensi: statusKompetensi,
        catatan: catatan || `Pembaruan skor kompetensi ${skill.nama_skill}`,
        dicatat_pada: new Date(),
      },
      { transaction }
    );
  }

  return hasil;
}

module.exports = {
  getStatusKompetensi,
  getStatusLabel,
  calculateWeightedCompetency,
  blendPortfolioScore,
  recalculateSkillCompetency,
};
