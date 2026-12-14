const { Op } = require('sequelize');
const {
  sequelize,
  Portofolio,
  FilePortofolio,
  PenilaianPortofolio,
  DetailPenilaian,
  KriteriaPenilaian,
  Mahasiswa,
  User,
  PerguruanTinggi,
  Skill,
  KategoriSkill,
} = require('../models');
const { AppError } = require('../middleware/errorHandler');
const { recalculateSkillCompetency, blendPortfolioScore } = require('../services/competencyService');
const { regenerateAdaptiveLearningPath } = require('../services/learningPathService');

async function getMentorDashboard(req, res, next) {
  try {
    const mentorId = req.mentorId;

    const [waitingCount, myReviews, kriteria] = await Promise.all([
      Portofolio.count({
        where: { status_penilaian: { [Op.in]: ['menunggu', 'dinilai_sistem', 'revisi'] } },
      }),
      PenilaianPortofolio.findAll({
        where: { mentor_id: mentorId },
        order: [['dinilai_pada', 'DESC']],
      }),
      KriteriaPenilaian.findAll({
        where: { is_active: true },
        order: [['id', 'ASC']],
      }),
    ]);

    const avgScore = myReviews.length > 0
      ? Math.round((myReviews.reduce((acc, r) => acc + Number(r.skor_total), 0) / myReviews.length) * 100) / 100
      : 0;

    res.json({
      success: true,
      data: {
        stats: {
          menunggu_penilaian: waitingCount,
          total_dinilai: myReviews.length,
          rata_rata_skor_diberikan: avgScore,
          jumlah_kriteria_aktif: kriteria.length,
        },
        kriteria,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function listPortofolioAntrean(req, res, next) {
  try {
    const { status } = req.query;
    const where = {};
    if (status && status !== 'semua') {
      where.status_penilaian = status;
    }

    const list = await Portofolio.findAll({
      where,
      include: [
        {
          model: Mahasiswa,
          as: 'mahasiswa',
          include: [
            { model: User, as: 'user', attributes: ['id', 'nama_lengkap', 'email'] },
            { model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan'] },
          ],
        },
        {
          model: Skill,
          as: 'skill',
          include: [{ model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] }],
        },
        { model: FilePortofolio, as: 'files' },
        {
          model: PenilaianPortofolio,
          as: 'penilaianList',
          include: [
            {
              model: DetailPenilaian,
              as: 'detailList',
              include: [{ model: KriteriaPenilaian, as: 'kriteria' }],
            },
          ],
        },
      ],
      order: [
        ['status_penilaian', 'ASC'],
        ['tanggal_unggah', 'DESC'],
      ],
    });

    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function submitPenilaian(req, res, next) {
  try {
    const mentorId = req.mentorId;
    if (!mentorId) {
      throw new AppError('Profil mentor tidak ditemukan.', 403);
    }

    const portofolioId = Number(req.params.id);
    const { detail_penilaian, komentar, saran_perbaikan, status } = req.body;

    if (!Array.isArray(detail_penilaian) || detail_penilaian.length === 0) {
      throw new AppError('Skor kriteria penilaian wajib diisi.', 400);
    }

    const porto = await Portofolio.findByPk(portofolioId);
    if (!porto) {
      throw new AppError('Portofolio tidak ditemukan.', 404);
    }

    const kriteriaAll = await KriteriaPenilaian.findAll({ where: { is_active: true } });
    const kriteriaMap = new Map(kriteriaAll.map((k) => [k.id, k]));

    let weightedSum = 0;
    let totalWeight = 0;
    const cleanedDetails = [];

    for (const item of detail_penilaian) {
      const kId = Number(item.kriteria_id);
      const kr = kriteriaMap.get(kId);
      if (!kr) continue;
      const skor = Number(item.skor);
      if (Number.isNaN(skor) || skor < 0 || skor > Number(kr.skor_maksimal)) {
        throw new AppError(`Skor untuk kriteria "${kr.nama_kriteria}" harus antara 0 dan ${kr.skor_maksimal}.`, 400);
      }
      const normalized = (skor / Number(kr.skor_maksimal)) * 100;
      const bobot = Number(kr.bobot_persen || 25);
      weightedSum += normalized * bobot;
      totalWeight += bobot;
      cleanedDetails.push({
        kriteria_id: kId,
        skor,
        catatan: item.catatan || null,
      });
    }

    if (cleanedDetails.length === 0 || totalWeight === 0) {
      throw new AppError('Minimal satu kriteria penilaian valid harus diisi.', 400);
    }

    const skorTotal = Math.round((weightedSum / totalWeight) * 100) / 100;
    const reviewStatus = status === 'revisi' ? 'revisi' : 'selesai';

    const result = await sequelize.transaction(async (transaction) => {
      const [penilaian, created] = await PenilaianPortofolio.findOrCreate({
        where: { portofolio_id: porto.id, mentor_id: mentorId },
        defaults: {
          portofolio_id: porto.id,
          mentor_id: mentorId,
          skor_total: skorTotal,
          komentar: komentar || null,
          saran_perbaikan: saran_perbaikan || null,
          status: reviewStatus,
          dinilai_pada: new Date(),
        },
        transaction,
      });

      if (!created) {
        await penilaian.update(
          {
            skor_total: skorTotal,
            komentar: komentar || null,
            saran_perbaikan: saran_perbaikan || null,
            status: reviewStatus,
            dinilai_pada: new Date(),
          },
          { transaction }
        );
        await DetailPenilaian.destroy({ where: { penilaian_id: penilaian.id }, transaction });
      }

      await DetailPenilaian.bulkCreate(
        cleanedDetails.map((d) => ({ ...d, penilaian_id: penilaian.id })),
        { transaction }
      );

      const blended = blendPortfolioScore(porto.skor_sistem, skorTotal);
      await porto.update(
        {
          skor_akhir: blended,
          status_penilaian: reviewStatus === 'revisi' ? 'revisi' : 'dinilai_mentor',
        },
        { transaction }
      );

      await recalculateSkillCompetency({
        mahasiswaId: porto.mahasiswa_id,
        skillId: porto.skill_id,
        sumberEvaluasi: 'portofolio_mentor',
        referensiId: penilaian.id,
        catatan: `Penilaian mentor pada portofolio "${porto.judul}" (skor ${skorTotal})`,
        recordHistory: true,
        transaction,
      });

      await regenerateAdaptiveLearningPath({
        mahasiswaId: porto.mahasiswa_id,
        alasanPembaruan: `Penilaian mentor baru pada portofolio "${porto.judul}".`,
        transaction,
      });

      return penilaian;
    });

    res.status(201).json({
      success: true,
      message: 'Penilaian portofolio berhasil disimpan dan kompetensi mahasiswa diperbarui.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function getRiwayatPenilaian(req, res, next) {
  try {
    const mentorId = req.mentorId;
    const riwayat = await PenilaianPortofolio.findAll({
      where: { mentor_id: mentorId },
      include: [
        {
          model: Portofolio,
          as: 'portofolio',
          include: [
            {
              model: Mahasiswa,
              as: 'mahasiswa',
              include: [
                { model: User, as: 'user', attributes: ['id', 'nama_lengkap'] },
                { model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan'] },
              ],
            },
            { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
          ],
        },
        {
          model: DetailPenilaian,
          as: 'detailList',
          include: [{ model: KriteriaPenilaian, as: 'kriteria', attributes: ['id', 'nama_kriteria', 'bobot_persen'] }],
        },
      ],
      order: [['dinilai_pada', 'DESC']],
    });

    res.json({ success: true, data: riwayat });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMentorDashboard,
  listPortofolioAntrean,
  submitPenilaian,
  getRiwayatPenilaian,
};
