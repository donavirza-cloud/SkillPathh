const express = require('express');
const router = express.Router();
const { PerguruanTinggi, KategoriSkill, Skill, Mahasiswa, Materi, TesKemampuan } = require('../models');

router.get('/perguruan-tinggi', async (req, res, next) => {
  try {
    const list = await PerguruanTinggi.findAll({
      where: { is_active: true },
      order: [['nama_pt', 'ASC']],
      attributes: ['id', 'kode_pt', 'nama_pt', 'singkatan', 'jenis', 'kota', 'provinsi'],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
});

router.get('/overview', async (req, res, next) => {
  try {
    const [kategori, totalSkill, totalPt, totalMahasiswa, totalMateri, totalTes] = await Promise.all([
      KategoriSkill.findAll({
        where: { is_active: true },
        order: [['urutan', 'ASC']],
        include: [{
          model: Skill,
          as: 'skills',
          where: { is_active: true },
          required: false,
          attributes: ['id', 'nama_skill', 'slug', 'tingkat_dasar', 'deskripsi'],
        }],
      }),
      Skill.count({ where: { is_active: true } }),
      PerguruanTinggi.count({ where: { is_active: true } }),
      Mahasiswa.count(),
      Materi.count({ where: { is_published: true } }),
      TesKemampuan.count({ where: { is_published: true } }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          total_kategori: kategori.length,
          total_skill: totalSkill,
          total_perguruan_tinggi: totalPt,
          total_mahasiswa: totalMahasiswa,
          total_materi: totalMateri,
          total_tes: totalTes,
        },
        kategori,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
