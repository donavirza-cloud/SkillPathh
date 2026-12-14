const { Op } = require('sequelize');
const {
  TargetSkill,
  HasilKompetensi,
  Skill,
  SkillPrasyarat,
  Materi,
  MateriSkill,
  JalurBelajar,
  DetailJalurBelajar,
} = require('../models');

const DIFFICULTY_RANK = { dasar: 1, menengah: 2, lanjut: 3 };
const PRIORITY_RANK = { tinggi: 3, sedang: 2, rendah: 1 };

function selectAllowedDifficulties(skorAkhir) {
  const s = Number(skorAkhir || 0);
  if (s < 50) return ['dasar', 'menengah', 'lanjut'];
  if (s < 70) return ['menengah', 'lanjut'];
  return ['lanjut', 'menengah'];
}

/**
 * Menghasilkan / memperbarui jalur belajar adaptif berbasis rule:
 * 1. Ambil target kompetensi mahasiswa & hasil kompetensi saat ini.
 * 2. Identifikasi skill dengan gap > 0 dan periksa prasyarat yang belum terpenuhi.
 * 3. Urutkan skill berdasarkan prasyarat belum terpenuhi, gap terbesar, dan prioritas.
 * 4. Ambil materi terkait dan sesuaikan tingkat kesulitan dengan skor mahasiswa.
 * 5. Simpan versi baru jalur_belajar (arsipkan versi sebelumnya) sambil mempertahankan progres materi selesai.
 */
async function regenerateAdaptiveLearningPath({
  mahasiswaId,
  alasanPembaruan = 'Pembaruan otomatis berdasarkan evaluasi kompetensi terbaru.',
  transaction,
}) {
  const [targets, hasilList, prasyaratAll] = await Promise.all([
    TargetSkill.findAll({
      where: { mahasiswa_id: mahasiswaId, status: { [Op.ne]: 'ditunda' } },
      include: [{ model: Skill, as: 'skill', where: { is_active: true } }],
      transaction,
    }),
    HasilKompetensi.findAll({
      where: { mahasiswa_id: mahasiswaId },
      include: [{ model: Skill, as: 'skill' }],
      transaction,
    }),
    SkillPrasyarat.findAll({
      include: [{ model: Skill, as: 'prasyaratSkill', where: { is_active: true } }],
      transaction,
    }),
  ]);

  const hasilMap = new Map(hasilList.map((h) => [h.skill_id, h]));

  // Kumpulkan skill kandidat dari target_skill (atau hasil kompetensi yang punya gap > 0)
  const candidateMap = new Map();
  for (const t of targets) {
    const h = hasilMap.get(t.skill_id);
    const skorSaatIni = Number(h?.skor_akhir ?? 0);
    const targetSkor = Number(t.target_skor);
    const gap = Math.round((targetSkor - skorSaatIni) * 100) / 100;
    candidateMap.set(t.skill_id, {
      skill: t.skill,
      skorSaatIni,
      targetSkor,
      gap,
      prioritas: PRIORITY_RANK[t.prioritas] || 2,
      isPrasyaratFor: null,
    });
  }

  for (const h of hasilList) {
    if (!candidateMap.has(h.skill_id) && Number(h.gap_skor) > 0 && h.skill) {
      candidateMap.set(h.skill_id, {
        skill: h.skill,
        skorSaatIni: Number(h.skor_akhir),
        targetSkor: Number(h.target_skor),
        gap: Number(h.gap_skor),
        prioritas: 2,
        isPrasyaratFor: null,
      });
    }
  }

  // Periksa prasyarat kompetensi untuk setiap skill kandidat dengan gap > 0
  const orderedQueue = [];
  const addedSkillIds = new Set();

  const sortedTargets = Array.from(candidateMap.values())
    .filter((item) => item.gap > 0)
    .sort((a, b) => (b.gap - a.gap) || (b.prioritas - a.prioritas));

  for (const item of sortedTargets) {
    const reqs = prasyaratAll.filter((p) => p.skill_id === item.skill.id);
    for (const req of reqs) {
      const reqHasil = hasilMap.get(req.prasyarat_skill_id);
      const reqScore = Number(reqHasil?.skor_akhir ?? 0);
      const minScore = Number(req.skor_minimum);
      if (reqScore < minScore && !addedSkillIds.has(req.prasyarat_skill_id)) {
        addedSkillIds.add(req.prasyarat_skill_id);
        orderedQueue.push({
          skill: req.prasyaratSkill,
          skorSaatIni: reqScore,
          targetSkor: minScore,
          gap: Math.round((minScore - reqScore) * 100) / 100,
          isPrerequisite: true,
          parentSkillName: item.skill.nama_skill,
        });
      }
    }

    if (!addedSkillIds.has(item.skill.id)) {
      addedSkillIds.add(item.skill.id);
      orderedQueue.push({
        skill: item.skill,
        skorSaatIni: item.skorSaatIni,
        targetSkor: item.targetSkor,
        gap: item.gap,
        isPrerequisite: false,
        parentSkillName: null,
      });
    }
  }

  // Ambil progres materi sebelumnya agar materi yang sudah selesai tidak tereset
  const prevActiveJalur = await JalurBelajar.findOne({
    where: { mahasiswa_id: mahasiswaId, status: 'aktif' },
    include: [{ model: DetailJalurBelajar, as: 'detailList' }],
    order: [['versi', 'DESC']],
    transaction,
  });

  const prevStatusMap = new Map();
  if (prevActiveJalur?.detailList) {
    for (const d of prevActiveJalur.detailList) {
      prevStatusMap.set(`${d.skill_id}:${d.materi_id}`, {
        status_materi: d.status_materi,
        selesai_pada: d.selesai_pada,
      });
    }
  }

  const nextVersi = prevActiveJalur ? Number(prevActiveJalur.versi) + 1 : 1;

  if (prevActiveJalur) {
    await prevActiveJalur.update({ status: 'arsip' }, { transaction });
  }

  // Ambil materi terkait dari database untuk semua skill di queue
  const queueSkillIds = orderedQueue.map((q) => q.skill.id);
  const materiLinks = queueSkillIds.length > 0
    ? await MateriSkill.findAll({
        where: { skill_id: { [Op.in]: queueSkillIds } },
        include: [
          {
            model: Materi,
            as: 'materi',
            where: { is_published: true },
          },
        ],
        transaction,
      })
    : [];

  const detailItems = [];
  const seenPairs = new Set();
  let urutanCounter = 1;

  for (const q of orderedQueue) {
    const allowedDiffs = selectAllowedDifficulties(q.skorSaatIni);
    const skillMateri = materiLinks
      .filter((ml) => ml.skill_id === q.skill.id && ml.materi)
      .sort((a, b) => {
        const diffCmp = (DIFFICULTY_RANK[a.materi.tingkat_kesulitan] || 1) - (DIFFICULTY_RANK[b.materi.tingkat_kesulitan] || 1);
        if (diffCmp !== 0) return diffCmp;
        return Number(b.relevansi_bobot) - Number(a.relevansi_bobot);
      });

    for (const ml of skillMateri) {
      const m = ml.materi;
      const key = `${q.skill.id}:${m.id}`;
      if (seenPairs.has(key)) continue;

      // Lewati materi dasar jika skor sudah berkembang (>= 50) kecuali sudah pernah dikerjakan
      const prev = prevStatusMap.get(key);
      const isDifficultyEligible = allowedDiffs.includes(m.tingkat_kesulitan);
      if (!isDifficultyEligible && prev?.status_materi !== 'selesai') {
        continue;
      }

      seenPairs.add(key);

      let alasan = '';
      if (q.isPrerequisite) {
        alasan = `Prasyarat wajib untuk ${q.parentSkillName}: skor ${q.skill.nama_skill} (${q.skorSaatIni}) masih di bawah batas minimum (${q.targetSkor}).`;
      } else {
        alasan = `Gap kompetensi ${q.skill.nama_skill} sebesar ${q.gap} poin (skor ${q.skorSaatIni} / target ${q.targetSkor}); direkomendasikan pada tingkat ${m.tingkat_kesulitan}.`;
      }

      detailItems.push({
        skill_id: q.skill.id,
        materi_id: m.id,
        urutan: urutanCounter++,
        tingkat_kesulitan: m.tingkat_kesulitan,
        status_materi: prev?.status_materi || 'belum_mulai',
        alasan_rekomendasi: alasan,
        skor_gap_saat_itu: q.gap,
        selesai_pada: prev?.selesai_pada || null,
      });
    }
  }

  const topGapSkill = orderedQueue[0];
  const ringkasan = orderedQueue.length === 0
    ? 'Selamat! Seluruh target kompetensi saat ini telah tercapai. Anda dapat menambah target skill baru.'
    : `Prioritas utama: ${topGapSkill.skill.nama_skill} (gap ${topGapSkill.gap} poin). Total ${detailItems.length} materi adaptif disusun.`;

  const newJalur = await JalurBelajar.create(
    {
      mahasiswa_id: mahasiswaId,
      versi: nextVersi,
      judul: `Jalur Belajar Adaptif #${nextVersi}`,
      ringkasan,
      status: detailItems.length === 0 && targets.length > 0 ? 'selesai' : 'aktif',
      alasan_pembaruan: alasanPembaruan,
      dibuat_pada: new Date(),
    },
    { transaction }
  );

  if (detailItems.length > 0) {
    await DetailJalurBelajar.bulkCreate(
      detailItems.map((d) => ({ ...d, jalur_id: newJalur.id })),
      { transaction }
    );
  }

  return newJalur;
}

module.exports = { regenerateAdaptiveLearningPath };
