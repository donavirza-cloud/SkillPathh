const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const {
  sequelize,
  KategoriSkill,
  Skill,
  SkillPrasyarat,
  TargetSkill,
  TesKemampuan,
  SoalTes,
  OpsiJawabanTes,
  HasilTes,
  DetailHasilTes,
  Materi,
  MateriSkill,
  Kuis,
  SoalKuis,
  OpsiJawabanKuis,
  PercobaanKuis,
  JawabanKuis,
  Portofolio,
  FilePortofolio,
  PenilaianPortofolio,
  DetailPenilaian,
  KriteriaPenilaian,
  Mentor,
  User,
  HasilKompetensi,
  JalurBelajar,
  DetailJalurBelajar,
  RiwayatProgress,
} = require('../models');
const { AppError } = require('../middleware/errorHandler');
const { recalculateSkillCompetency, getStatusLabel } = require('../services/competencyService');
const { regenerateAdaptiveLearningPath } = require('../services/learningPathService');

function computeInitialPortfolioScore({ deskripsi, tautan_eksternal, filesCount }) {
  let score = 62;
  if (filesCount > 0) score += 15;
  if (tautan_eksternal && tautan_eksternal.trim().length > 0) score += 13;
  if (deskripsi && deskripsi.trim().length >= 80) score += 10;
  return Math.min(98, score);
}

async function getDashboardSummary(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const [targets, kompetensiList, portofolioCount, jalurAktif, riwayat] = await Promise.all([
      TargetSkill.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill', include: [{ model: KategoriSkill, as: 'kategori' }] }],
      }),
      HasilKompetensi.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill', include: [{ model: KategoriSkill, as: 'kategori' }] }],
        order: [['gap_skor', 'DESC']],
      }),
      Portofolio.count({ where: { mahasiswa_id: mahasiswaId } }),
      JalurBelajar.findOne({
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
            order: [['urutan', 'ASC']],
          },
        ],
      }),
      RiwayatProgress.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] }],
        order: [['dicatat_pada', 'ASC']],
        limit: 20,
      }),
    ]);

    const detailList = (jalurAktif?.detailList || []).sort((a, b) => a.urutan - b.urutan);
    const materiSelesaiCount = detailList.filter((d) => d.status_materi === 'selesai').length;
    const avgSkor = kompetensiList.length > 0
      ? Math.round((kompetensiList.reduce((acc, k) => acc + Number(k.skor_akhir), 0) / kompetensiList.length) * 100) / 100
      : 0;

    const skillsToImprove = kompetensiList
      .filter((k) => Number(k.gap_skor) > 0 || k.status_kompetensi === 'perlu_ditingkatkan' || k.status_kompetensi === 'berkembang')
      .slice(0, 5)
      .map((k) => ({
        skill_id: k.skill_id,
        nama_skill: k.skill?.nama_skill,
        kategori: k.skill?.kategori?.nama_kategori,
        skor_akhir: Number(k.skor_akhir),
        target_skor: Number(k.target_skor),
        gap_skor: Number(k.gap_skor),
        status_kompetensi: k.status_kompetensi,
        status_label: getStatusLabel(k.status_kompetensi),
      }));

    const latestRecommendations = detailList
      .filter((d) => d.status_materi !== 'selesai' && d.status_materi !== 'dilewati')
      .slice(0, 4);

    res.json({
      success: true,
      data: {
        stats: {
          total_skill_dipelajari: Math.max(targets.length, kompetensiList.length),
          rata_rata_skor: avgSkor,
          materi_selesai: materiSelesaiCount,
          total_portofolio: portofolioCount,
        },
        grafik_kompetensi: kompetensiList.map((k) => ({
          skill: k.skill?.nama_skill,
          skor: Number(k.skor_akhir),
          target: Number(k.target_skor),
        })),
        riwayat_terbaru: riwayat.map((r) => ({
          tanggal: r.dicatat_pada,
          skill: r.skill?.nama_skill,
          skor_akhir: Number(r.skor_akhir),
          sumber: r.sumber_evaluasi,
        })),
        skill_perlu_ditingkatkan: skillsToImprove,
        rekomendasi_materi: latestRecommendations,
        jalur_belajar_aktif: jalurAktif
          ? {
              id: jalurAktif.id,
              versi: jalurAktif.versi,
              judul: jalurAktif.judul,
              ringkasan: jalurAktif.ringkasan,
              total_item: detailList.length,
              selesai_item: materiSelesaiCount,
              items: detailList.slice(0, 5),
            }
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function exploreSkills(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const { kategori_id, search } = req.query;

    const katWhere = { is_active: true };
    if (kategori_id) katWhere.id = Number(kategori_id);

    const skillWhere = { is_active: true };
    if (search) {
      skillWhere[Op.or] = [
        { nama_skill: { [Op.like]: `%${search}%` } },
        { deskripsi: { [Op.like]: `%${search}%` } },
      ];
    }

    const [categories, targets, kompetensi] = await Promise.all([
      KategoriSkill.findAll({
        where: katWhere,
        order: [['urutan', 'ASC']],
        include: [
          {
            model: Skill,
            as: 'skills',
            where: skillWhere,
            required: false,
            include: [
              {
                model: SkillPrasyarat,
                as: 'prasyaratItems',
                include: [{ model: Skill, as: 'prasyaratSkill', attributes: ['id', 'nama_skill'] }],
              },
            ],
          },
        ],
      }),
      TargetSkill.findAll({ where: { mahasiswa_id: mahasiswaId } }),
      HasilKompetensi.findAll({ where: { mahasiswa_id: mahasiswaId } }),
    ]);

    const targetMap = new Map(targets.map((t) => [t.skill_id, t]));
    const kompMap = new Map(kompetensi.map((k) => [k.skill_id, k]));

    const formatted = categories.map((cat) => ({
      id: cat.id,
      nama_kategori: cat.nama_kategori,
      slug: cat.slug,
      deskripsi: cat.deskripsi,
      ikon: cat.ikon,
      skills: (cat.skills || []).map((s) => {
        const t = targetMap.get(s.id);
        const k = kompMap.get(s.id);
        return {
          id: s.id,
          kategori_id: s.kategori_id,
          nama_skill: s.nama_skill,
          slug: s.slug,
          deskripsi: s.deskripsi,
          tingkat_dasar: s.tingkat_dasar,
          target_skor_sistem: Number(s.target_skor_sistem),
          prasyarat: (s.prasyaratItems || []).map((p) => ({
            id: p.prasyarat_skill_id,
            nama_skill: p.prasyaratSkill?.nama_skill,
            skor_minimum: Number(p.skor_minimum),
            wajib: p.wajib,
          })),
          target_mahasiswa: t || null,
          hasil_kompetensi: k || null,
        };
      }),
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

async function getTargets(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const [targets, kompetensi] = await Promise.all([
      TargetSkill.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [
          {
            model: Skill,
            as: 'skill',
            include: [{ model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] }],
          },
        ],
        order: [['created_at', 'DESC']],
      }),
      HasilKompetensi.findAll({ where: { mahasiswa_id: mahasiswaId } }),
    ]);

    const kompMap = new Map(kompetensi.map((k) => [k.skill_id, k]));
    const result = targets.map((t) => {
      const k = kompMap.get(t.skill_id);
      return {
        ...t.get({ plain: true }),
        skor_saat_ini: k ? Number(k.skor_akhir) : 0,
        gap_skor: k ? Number(k.gap_skor) : Number(t.target_skor),
        status_kompetensi: k ? k.status_kompetensi : 'perlu_ditingkatkan',
      };
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function addTarget(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const { skill_id, target_skor, prioritas, tanggal_target } = req.body;
    if (!skill_id) {
      throw new AppError('Skill wajib dipilih.', 400);
    }

    const skill = await Skill.findOne({ where: { id: Number(skill_id), is_active: true } });
    if (!skill) {
      throw new AppError('Skill tidak ditemukan.', 404);
    }

    const numericTarget = Number(target_skor ?? skill.target_skor_sistem ?? 80);
    if (Number.isNaN(numericTarget) || numericTarget < 10 || numericTarget > 100) {
      throw new AppError('Target skor harus antara 10 hingga 100.', 400);
    }

    const created = await sequelize.transaction(async (transaction) => {
      const [targetRow, isNew] = await TargetSkill.findOrCreate({
        where: { mahasiswa_id: mahasiswaId, skill_id: skill.id },
        defaults: {
          mahasiswa_id: mahasiswaId,
          skill_id: skill.id,
          target_skor: numericTarget,
          prioritas: prioritas || 'sedang',
          status: 'aktif',
          tanggal_target: tanggal_target || null,
        },
        transaction,
      });

      if (!isNew) {
        await targetRow.update(
          {
            target_skor: numericTarget,
            prioritas: prioritas || targetRow.prioritas,
            status: 'aktif',
            tanggal_target: tanggal_target || targetRow.tanggal_target,
          },
          { transaction }
        );
      }

      await recalculateSkillCompetency({
        mahasiswaId,
        skillId: skill.id,
        sumberEvaluasi: 'penyesuaian',
        catatan: `Penetapan target skill ${skill.nama_skill} (${numericTarget})`,
        recordHistory: false,
        transaction,
      });

      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: `Menambahkan/memperbarui target skill: ${skill.nama_skill}`,
        transaction,
      });

      return targetRow;
    });

    res.status(201).json({
      success: true,
      message: `Target kompetensi "${skill.nama_skill}" disimpan dan jalur belajar diperbarui.`,
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

async function updateTarget(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const { id } = req.params;
    const { target_skor, prioritas, status, tanggal_target } = req.body;

    const targetRow = await TargetSkill.findOne({ where: { id: Number(id), mahasiswa_id: mahasiswaId } });
    if (!targetRow) {
      throw new AppError('Target skill tidak ditemukan.', 404);
    }

    await sequelize.transaction(async (transaction) => {
      await targetRow.update(
        {
          ...(target_skor !== undefined ? { target_skor: Number(target_skor) } : {}),
          ...(prioritas ? { prioritas } : {}),
          ...(status ? { status } : {}),
          ...(tanggal_target !== undefined ? { tanggal_target: tanggal_target || null } : {}),
        },
        { transaction }
      );

      await recalculateSkillCompetency({
        mahasiswaId,
        skillId: targetRow.skill_id,
        sumberEvaluasi: 'penyesuaian',
        recordHistory: false,
        transaction,
      });

      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: 'Pembaruan target skor atau prioritas kompetensi.',
        transaction,
      });
    });

    res.json({ success: true, message: 'Target skill berhasil diperbarui.', data: targetRow });
  } catch (err) {
    next(err);
  }
}

async function deleteTarget(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const { id } = req.params;

    const targetRow = await TargetSkill.findOne({ where: { id: Number(id), mahasiswa_id: mahasiswaId } });
    if (!targetRow) {
      throw new AppError('Target skill tidak ditemukan.', 404);
    }

    await sequelize.transaction(async (transaction) => {
      await targetRow.destroy({ transaction });
      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: 'Penghapusan target kompetensi.',
        transaction,
      });
    });

    res.json({ success: true, message: 'Target skill berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function listTes(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const tests = await TesKemampuan.findAll({
      where: { is_published: true },
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        { model: SoalTes, as: 'soalList', attributes: ['id'] },
      ],
      order: [['id', 'ASC']],
    });

    const hasilList = await HasilTes.findAll({
      where: { mahasiswa_id: mahasiswaId, status: 'selesai' },
      order: [['waktu_selesai', 'DESC']],
    });

    const latestByTes = new Map();
    for (const h of hasilList) {
      if (!latestByTes.has(h.tes_id)) {
        latestByTes.set(h.tes_id, h);
      }
    }

    const formatted = tests.map((t) => {
      const latest = latestByTes.get(t.id);
      return {
        id: t.id,
        judul: t.judul,
        deskripsi: t.deskripsi,
        tingkat: t.tingkat,
        durasi_menit: t.durasi_menit,
        passing_score: Number(t.passing_score),
        skill: t.skill,
        kategori: t.kategori,
        jumlah_soal: t.soalList?.length || 0,
        riwayat_terakhir: latest
          ? {
              hasil_id: latest.id,
              skor_total: Number(latest.skor_total),
              jumlah_benar: latest.jumlah_benar,
              jumlah_soal: latest.jumlah_soal,
              waktu_selesai: latest.waktu_selesai,
            }
          : null,
      };
    });

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

async function getTesDetail(req, res, next) {
  try {
    const tes = await TesKemampuan.findOne({
      where: { id: Number(req.params.id), is_published: true },
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        {
          model: SoalTes,
          as: 'soalList',
          include: [
            { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
            { model: OpsiJawabanTes, as: 'opsiList', attributes: ['id', 'label', 'teks_opsi'] },
          ],
        },
      ],
    });

    if (!tes) {
      throw new AppError('Tes kemampuan tidak ditemukan.', 404);
    }

    const plain = tes.get({ plain: true });
    plain.soalList = (plain.soalList || [])
      .sort((a, b) => a.urutan - b.urutan)
      .map((s) => ({
        ...s,
        opsiList: (s.opsiList || []).sort((a, b) => a.label.localeCompare(b.label)),
      }));

    res.json({ success: true, data: plain });
  } catch (err) {
    next(err);
  }
}

async function submitTes(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const tesId = Number(req.params.id);
    const { jawaban } = req.body; // [{ soal_id, opsi_id }]

    if (!Array.isArray(jawaban) || jawaban.length === 0) {
      throw new AppError('Jawaban tes wajib dikirimkan.', 400);
    }

    const tes = await TesKemampuan.findOne({
      where: { id: tesId, is_published: true },
      include: [
        {
          model: SoalTes,
          as: 'soalList',
          include: [
            { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
            { model: OpsiJawabanTes, as: 'opsiList' },
          ],
        },
      ],
    });

    if (!tes || !tes.soalList || tes.soalList.length === 0) {
      throw new AppError('Tes atau soal tidak ditemukan.', 404);
    }

    const answerMap = new Map(jawaban.map((j) => [Number(j.soal_id), Number(j.opsi_id)]));

    const output = await sequelize.transaction(async (transaction) => {
      let totalBobot = 0;
      let totalPoin = 0;
      let jumlahBenar = 0;

      const skillBreakdown = new Map();
      const detailRecords = [];

      for (const soal of tes.soalList) {
        const chosenOpsiId = answerMap.get(soal.id) || null;
        const chosenOpsi = soal.opsiList.find((o) => o.id === chosenOpsiId) || null;
        const isBenar = Boolean(chosenOpsi?.is_benar);
        const bobot = Number(soal.bobot_nilai || 1);

        totalBobot += bobot;
        if (isBenar) {
          totalPoin += bobot;
          jumlahBenar += 1;
        }

        if (!skillBreakdown.has(soal.skill_id)) {
          skillBreakdown.set(soal.skill_id, {
            skill_id: soal.skill_id,
            nama_skill: soal.skill?.nama_skill || 'Skill',
            benar: 0,
            total: 0,
            bobotTotal: 0,
            bobotBenar: 0,
          });
        }
        const sb = skillBreakdown.get(soal.skill_id);
        sb.total += 1;
        sb.bobotTotal += bobot;
        if (isBenar) {
          sb.benar += 1;
          sb.bobotBenar += bobot;
        }

        detailRecords.push({
          soal_id: soal.id,
          opsi_dipilih_id: chosenOpsi ? chosenOpsi.id : null,
          is_benar: isBenar,
          poin_diperoleh: isBenar ? bobot : 0,
          pembahasan: soal.pembahasan,
          pertanyaan: soal.pertanyaan,
        });
      }

      const skorTotal = totalBobot > 0 ? Math.round((totalPoin / totalBobot) * 10000) / 100 : 0;

      const hasilTes = await HasilTes.create(
        {
          mahasiswa_id: mahasiswaId,
          tes_id: tes.id,
          skor_total: skorTotal,
          jumlah_benar: jumlahBenar,
          jumlah_soal: tes.soalList.length,
          waktu_mulai: new Date(),
          waktu_selesai: new Date(),
          status: 'selesai',
        },
        { transaction }
      );

      await DetailHasilTes.bulkCreate(
        detailRecords.map((d) => ({
          hasil_tes_id: hasilTes.id,
          soal_id: d.soal_id,
          opsi_dipilih_id: d.opsi_dipilih_id,
          is_benar: d.is_benar,
          poin_diperoleh: d.poin_diperoleh,
        })),
        { transaction }
      );

      // Pastikan setiap skill pada soal memiliki hasil_kompetensi terbaru
      for (const skillId of skillBreakdown.keys()) {
        await recalculateSkillCompetency({
          mahasiswaId,
          skillId,
          sumberEvaluasi: 'tes',
          referensiId: hasilTes.id,
          catatan: `Menyelesaikan ${tes.judul}`,
          recordHistory: true,
          transaction,
        });
      }

      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: `Evaluasi baru dari ${tes.judul} (skor ${skorTotal}).`,
        transaction,
      });

      const breakdownPerKompetensi = Array.from(skillBreakdown.values()).map((sb) => ({
        skill_id: sb.skill_id,
        nama_skill: sb.nama_skill,
        jumlah_benar: sb.benar,
        jumlah_soal: sb.total,
        skor: sb.bobotTotal > 0 ? Math.round((sb.bobotBenar / sb.bobotTotal) * 10000) / 100 : 0,
      }));

      return {
        hasil_id: hasilTes.id,
        tes_judul: tes.judul,
        skor_total: skorTotal,
        passing_score: Number(tes.passing_score),
        lulus: skorTotal >= Number(tes.passing_score),
        jumlah_benar: jumlahBenar,
        jumlah_soal: tes.soalList.length,
        breakdown_kompetensi: breakdownPerKompetensi,
        detail_jawaban: detailRecords,
      };
    });

    res.status(201).json({
      success: true,
      message: 'Tes berhasil diselesaikan dan kompetensi diperbarui.',
      data: output,
    });
  } catch (err) {
    next(err);
  }
}

async function listMateri(req, res, next) {
  try {
    const { kategori_id, tingkat_kesulitan, search } = req.query;
    const where = { is_published: true };
    if (kategori_id) where.kategori_id = Number(kategori_id);
    if (tingkat_kesulitan) where.tingkat_kesulitan = tingkat_kesulitan;
    if (search) {
      where[Op.or] = [
        { judul: { [Op.like]: `%${search}%` } },
        { deskripsi: { [Op.like]: `%${search}%` } },
      ];
    }

    const materi = await Materi.findAll({
      where,
      include: [
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        { model: Skill, as: 'skills', attributes: ['id', 'nama_skill', 'tingkat_dasar'], through: { attributes: [] } },
        { model: Kuis, as: 'kuisList', where: { is_published: true }, required: false, attributes: ['id', 'judul'] },
      ],
      order: [['urutan', 'ASC'], ['id', 'ASC']],
    });

    res.json({ success: true, data: materi });
  } catch (err) {
    next(err);
  }
}

async function getMateriDetail(req, res, next) {
  try {
    const materi = await Materi.findOne({
      where: { id: Number(req.params.id), is_published: true },
      include: [
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        { model: Skill, as: 'skills', attributes: ['id', 'nama_skill', 'tingkat_dasar'], through: { attributes: [] } },
        { model: Kuis, as: 'kuisList', where: { is_published: true }, required: false },
      ],
    });
    if (!materi) {
      throw new AppError('Materi tidak ditemukan.', 404);
    }
    res.json({ success: true, data: materi });
  } catch (err) {
    next(err);
  }
}

async function listKuis(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const kuisList = await Kuis.findAll({
      where: { is_published: true },
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: Materi, as: 'materi', attributes: ['id', 'judul'] },
        { model: SoalKuis, as: 'soalList', attributes: ['id'] },
      ],
      order: [['id', 'ASC']],
    });

    const attempts = await PercobaanKuis.findAll({
      where: { mahasiswa_id: mahasiswaId },
      order: [['waktu_selesai', 'DESC']],
    });

    const latestByKuis = new Map();
    for (const a of attempts) {
      if (!latestByKuis.has(a.kuis_id)) latestByKuis.set(a.kuis_id, a);
    }

    const formatted = kuisList.map((k) => {
      const att = latestByKuis.get(k.id);
      return {
        id: k.id,
        judul: k.judul,
        deskripsi: k.deskripsi,
        tingkat_kesulitan: k.tingkat_kesulitan,
        durasi_menit: k.durasi_menit,
        passing_score: Number(k.passing_score),
        skill: k.skill,
        materi: k.materi,
        jumlah_soal: k.soalList?.length || 0,
        percobaan_terakhir: att
          ? {
              id: att.id,
              skor: Number(att.skor),
              lulus: att.lulus,
              waktu_selesai: att.waktu_selesai,
            }
          : null,
      };
    });

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

async function getKuisDetail(req, res, next) {
  try {
    const kuis = await Kuis.findOne({
      where: { id: Number(req.params.id), is_published: true },
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: Materi, as: 'materi', attributes: ['id', 'judul'] },
        {
          model: SoalKuis,
          as: 'soalList',
          include: [{ model: OpsiJawabanKuis, as: 'opsiList', attributes: ['id', 'label', 'teks_opsi'] }],
        },
      ],
    });
    if (!kuis) {
      throw new AppError('Kuis tidak ditemukan.', 404);
    }

    const plain = kuis.get({ plain: true });
    plain.soalList = (plain.soalList || [])
      .sort((a, b) => a.urutan - b.urutan)
      .map((s) => ({
        ...s,
        opsiList: (s.opsiList || []).sort((a, b) => a.label.localeCompare(b.label)),
      }));

    res.json({ success: true, data: plain });
  } catch (err) {
    next(err);
  }
}

async function submitKuis(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const kuisId = Number(req.params.id);
    const { jawaban } = req.body;

    if (!Array.isArray(jawaban) || jawaban.length === 0) {
      throw new AppError('Jawaban kuis wajib diisi.', 400);
    }

    const kuis = await Kuis.findOne({
      where: { id: kuisId, is_published: true },
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: SoalKuis, as: 'soalList', include: [{ model: OpsiJawabanKuis, as: 'opsiList' }] },
      ],
    });

    if (!kuis || !kuis.soalList || kuis.soalList.length === 0) {
      throw new AppError('Kuis atau soal tidak ditemukan.', 404);
    }

    const answerMap = new Map(jawaban.map((j) => [Number(j.soal_kuis_id), Number(j.opsi_id)]));

    const result = await sequelize.transaction(async (transaction) => {
      let totalBobot = 0;
      let totalPoin = 0;
      let jumlahBenar = 0;
      const details = [];

      for (const soal of kuis.soalList) {
        const chosenId = answerMap.get(soal.id) || null;
        const chosenOpsi = soal.opsiList.find((o) => o.id === chosenId) || null;
        const isBenar = Boolean(chosenOpsi?.is_benar);
        const bobot = Number(soal.bobot_nilai || 1);
        totalBobot += bobot;
        if (isBenar) {
          totalPoin += bobot;
          jumlahBenar += 1;
        }
        details.push({
          soal_kuis_id: soal.id,
          opsi_dipilih_id: chosenOpsi ? chosenOpsi.id : null,
          is_benar: isBenar,
          pertanyaan: soal.pertanyaan,
          pembahasan: soal.pembahasan,
        });
      }

      const skor = totalBobot > 0 ? Math.round((totalPoin / totalBobot) * 10000) / 100 : 0;
      const lulus = skor >= Number(kuis.passing_score);

      const percobaan = await PercobaanKuis.create(
        {
          mahasiswa_id: mahasiswaId,
          kuis_id: kuis.id,
          skor,
          jumlah_benar: jumlahBenar,
          jumlah_soal: kuis.soalList.length,
          lulus,
          waktu_mulai: new Date(),
          waktu_selesai: new Date(),
        },
        { transaction }
      );

      await JawabanKuis.bulkCreate(
        details.map((d) => ({
          percobaan_id: percobaan.id,
          soal_kuis_id: d.soal_kuis_id,
          opsi_dipilih_id: d.opsi_dipilih_id,
          is_benar: d.is_benar,
        })),
        { transaction }
      );

      await recalculateSkillCompetency({
        mahasiswaId,
        skillId: kuis.skill_id,
        sumberEvaluasi: 'kuis',
        referensiId: percobaan.id,
        catatan: `Menyelesaikan ${kuis.judul} (skor ${skor})`,
        recordHistory: true,
        transaction,
      });

      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: `Evaluasi baru dari ${kuis.judul} (skor ${skor}).`,
        transaction,
      });

      return {
        percobaan_id: percobaan.id,
        kuis_judul: kuis.judul,
        skill: kuis.skill?.nama_skill,
        skor,
        passing_score: Number(kuis.passing_score),
        lulus,
        jumlah_benar: jumlahBenar,
        jumlah_soal: kuis.soalList.length,
        detail_jawaban: details,
      };
    });

    res.status(201).json({
      success: true,
      message: 'Kuis selesai dinilai dan skor kompetensi diperbarui.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function listPortofolio(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const list = await Portofolio.findAll({
      where: { mahasiswa_id: mahasiswaId },
      include: [
        { model: Skill, as: 'skill', include: [{ model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] }] },
        { model: FilePortofolio, as: 'files' },
        {
          model: PenilaianPortofolio,
          as: 'penilaianList',
          include: [
            {
              model: Mentor,
              as: 'mentor',
              include: [{ model: User, as: 'user', attributes: ['id', 'nama_lengkap'] }],
            },
            {
              model: DetailPenilaian,
              as: 'detailList',
              include: [{ model: KriteriaPenilaian, as: 'kriteria', attributes: ['id', 'nama_kriteria', 'bobot_persen'] }],
            },
          ],
        },
      ],
      order: [['tanggal_unggah', 'DESC']],
    });

    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createPortofolio(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const { skill_id, judul, deskripsi, tautan_eksternal, jenis_tautan } = req.body;
    const uploadedFiles = req.files || [];

    if (!skill_id || !judul || !deskripsi) {
      throw new AppError('Skill terkait, judul karya, dan deskripsi wajib diisi.', 400);
    }

    if (uploadedFiles.length === 0 && (!tautan_eksternal || !tautan_eksternal.trim())) {
      throw new AppError('Unggah minimal 1 file karya atau sertakan tautan portofolio eksternal.', 400);
    }

    if (tautan_eksternal && tautan_eksternal.trim()) {
      try {
        new URL(tautan_eksternal.trim());
      } catch {
        throw new AppError('Format tautan eksternal harus berupa URL yang valid (mis. https://...).', 400);
      }
    }

    const skill = await Skill.findOne({ where: { id: Number(skill_id), is_active: true } });
    if (!skill) {
      throw new AppError('Skill tidak ditemukan.', 404);
    }

    const skorSistem = computeInitialPortfolioScore({
      deskripsi,
      tautan_eksternal,
      filesCount: uploadedFiles.length,
    });

    const created = await sequelize.transaction(async (transaction) => {
      const porto = await Portofolio.create(
        {
          mahasiswa_id: mahasiswaId,
          skill_id: skill.id,
          judul: String(judul).trim(),
          deskripsi: String(deskripsi).trim(),
          tautan_eksternal: tautan_eksternal ? tautan_eksternal.trim() : null,
          jenis_tautan: tautan_eksternal ? (jenis_tautan || 'website') : null,
          skor_sistem: skorSistem,
          skor_akhir: skorSistem,
          status_penilaian: 'dinilai_sistem',
          tanggal_unggah: new Date(),
        },
        { transaction }
      );

      if (uploadedFiles.length > 0) {
        await FilePortofolio.bulkCreate(
          uploadedFiles.map((f) => ({
            portofolio_id: porto.id,
            nama_file_asli: f.originalname,
            nama_file_simpan: f.filename,
            file_path: `/uploads/portofolio/${f.filename}`,
            mime_type: f.mimetype,
            ukuran_byte: f.size,
          })),
          { transaction }
        );
      }

      await recalculateSkillCompetency({
        mahasiswaId,
        skillId: skill.id,
        sumberEvaluasi: 'portofolio_sistem',
        referensiId: porto.id,
        catatan: `Unggah portofolio: ${porto.judul}`,
        recordHistory: true,
        transaction,
      });

      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: `Unggah portofolio baru pada skill ${skill.nama_skill}.`,
        transaction,
      });

      return porto;
    });

    res.status(201).json({
      success: true,
      message: 'Portofolio berhasil diunggah dan evaluasi awal sistem tercatat.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

async function deletePortofolio(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const porto = await Portofolio.findOne({
      where: { id: Number(req.params.id), mahasiswa_id: mahasiswaId },
      include: [{ model: FilePortofolio, as: 'files' }],
    });

    if (!porto) {
      throw new AppError('Portofolio tidak ditemukan.', 404);
    }

    const filePaths = (porto.files || []).map((f) => path.join(__dirname, '..', f.file_path.replace(/^\//, '')));
    const skillId = porto.skill_id;

    await sequelize.transaction(async (transaction) => {
      await porto.destroy({ transaction });
      await recalculateSkillCompetency({
        mahasiswaId,
        skillId,
        sumberEvaluasi: 'penyesuaian',
        catatan: 'Portofolio dihapus oleh mahasiswa',
        recordHistory: false,
        transaction,
      });
      await regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: 'Penghapusan portofolio.',
        transaction,
      });
    });

    for (const fp of filePaths) {
      if (fs.existsSync(fp)) {
        fs.unlink(fp, () => {});
      }
    }

    res.json({ success: true, message: 'Portofolio berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function getJalurBelajar(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const [jalurList, targets, hasilKompetensi] = await Promise.all([
      JalurBelajar.findAll({
        where: { mahasiswa_id: mahasiswaId },
        order: [['versi', 'DESC']],
        include: [
          {
            model: DetailJalurBelajar,
            as: 'detailList',
            include: [
              { model: Skill, as: 'skill', include: [{ model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] }] },
              { model: Materi, as: 'materi' },
            ],
          },
        ],
      }),
      TargetSkill.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill' }],
      }),
      HasilKompetensi.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill' }],
      }),
    ]);

    const formattedJalur = jalurList.map((j) => {
      const plain = j.get({ plain: true });
      plain.detailList = (plain.detailList || []).sort((a, b) => a.urutan - b.urutan);
      const total = plain.detailList.length;
      const selesai = plain.detailList.filter((d) => d.status_materi === 'selesai').length;
      plain.progress_persen = total > 0 ? Math.round((selesai / total) * 100) : 0;
      return plain;
    });

    const aktif = formattedJalur.find((j) => j.status === 'aktif') || formattedJalur[0] || null;
    const riwayat = formattedJalur.filter((j) => !aktif || j.id !== aktif.id);

    res.json({
      success: true,
      data: {
        jalur_aktif: aktif,
        riwayat_jalur: riwayat,
        target_kompetensi: targets,
        skill_gap: hasilKompetensi.filter((h) => Number(h.gap_skor) > 0),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateJalurDetailStatus(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const detailId = Number(req.params.detailId);
    const { status_materi } = req.body;

    const allowed = ['belum_mulai', 'sedang_dipelajari', 'selesai', 'dilewati'];
    if (!allowed.includes(status_materi)) {
      throw new AppError('Status materi tidak valid.', 400);
    }

    const detail = await DetailJalurBelajar.findByPk(detailId, {
      include: [{ model: JalurBelajar, as: 'jalur', where: { mahasiswa_id: mahasiswaId } }],
    });

    if (!detail) {
      throw new AppError('Item jalur belajar tidak ditemukan.', 404);
    }

    await detail.update({
      status_materi,
      selesai_pada: status_materi === 'selesai' ? new Date() : null,
    });

    res.json({
      success: true,
      message: 'Status materi pada jalur belajar diperbarui.',
      data: detail,
    });
  } catch (err) {
    next(err);
  }
}

async function triggerRegenerateJalur(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;
    const newJalur = await sequelize.transaction(async (transaction) => {
      return regenerateAdaptiveLearningPath({
        mahasiswaId,
        alasanPembaruan: 'Pembaruan jalur belajar diminta manual oleh mahasiswa.',
        transaction,
      });
    });

    res.json({
      success: true,
      message: 'Jalur belajar adaptif berhasil disusun ulang.',
      data: newJalur,
    });
  } catch (err) {
    next(err);
  }
}

async function getPerkembanganSkill(req, res, next) {
  try {
    const mahasiswaId = req.mahasiswaId;

    const [kompetensiList, riwayatProgress, hasilTesList] = await Promise.all([
      HasilKompetensi.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill', include: [{ model: KategoriSkill, as: 'kategori' }] }],
        order: [['skor_akhir', 'DESC']],
      }),
      RiwayatProgress.findAll({
        where: { mahasiswa_id: mahasiswaId },
        include: [{ model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] }],
        order: [['dicatat_pada', 'ASC']],
      }),
      HasilTes.findAll({
        where: { mahasiswa_id: mahasiswaId, status: 'selesai' },
        include: [{ model: TesKemampuan, as: 'tes', attributes: ['id', 'judul'] }],
        order: [['waktu_selesai', 'ASC']],
      }),
    ]);

    const tesAwal = hasilTesList[0] || null;
    const tesTerbaru = hasilTesList.length > 0 ? hasilTesList[hasilTesList.length - 1] : null;

    res.json({
      success: true,
      data: {
        kompetensi: kompetensiList.map((k) => ({
          ...k.get({ plain: true }),
          status_label: getStatusLabel(k.status_kompetensi),
        })),
        perbandingan_tes: {
          tes_awal: tesAwal
            ? { judul: tesAwal.tes?.judul, skor_total: Number(tesAwal.skor_total), tanggal: tesAwal.waktu_selesai }
            : null,
          tes_terbaru: tesTerbaru
            ? { judul: tesTerbaru.tes?.judul, skor_total: Number(tesTerbaru.skor_total), tanggal: tesTerbaru.waktu_selesai }
            : null,
          selisih_skor: tesAwal && tesTerbaru
            ? Math.round((Number(tesTerbaru.skor_total) - Number(tesAwal.skor_total)) * 100) / 100
            : 0,
          total_tes_diikuti: hasilTesList.length,
        },
        riwayat_perubahan: riwayatProgress,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardSummary,
  exploreSkills,
  getTargets,
  addTarget,
  updateTarget,
  deleteTarget,
  listTes,
  getTesDetail,
  submitTes,
  listMateri,
  getMateriDetail,
  listKuis,
  getKuisDetail,
  submitKuis,
  listPortofolio,
  createPortofolio,
  deletePortofolio,
  getJalurBelajar,
  updateJalurDetailStatus,
  triggerRegenerateJalur,
  getPerkembanganSkill,
};
