const bcrypt = require('bcrypt');
const {
  sequelize,
  User,
  PerguruanTinggi,
  Mahasiswa,
  Mentor,
  KategoriSkill,
  Skill,
  SkillPrasyarat,
  TesKemampuan,
  SoalTes,
  OpsiJawabanTes,
  HasilTes,
  Materi,
  MateriSkill,
  Kuis,
  SoalKuis,
  OpsiJawabanKuis,
  PercobaanKuis,
  Portofolio,
  KriteriaPenilaian,
  ChatbotIntent,
  ChatbotFaq,
} = require('../models');
const { AppError } = require('../middleware/errorHandler');
const { recalculateSkillCompetency } = require('../services/competencyService');
const { regenerateAdaptiveLearningPath } = require('../services/learningPathService');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function getAdminDashboard(req, res, next) {
  try {
    const [
      totalMahasiswa,
      totalMentor,
      totalKategori,
      totalSkill,
      totalMateri,
      totalTes,
      totalKuis,
      totalPortofolio,
      totalHasilTes,
      totalPercobaanKuis,
      ptStats,
      kategoriStats,
    ] = await Promise.all([
      Mahasiswa.count(),
      Mentor.count(),
      KategoriSkill.count(),
      Skill.count(),
      Materi.count(),
      TesKemampuan.count(),
      Kuis.count(),
      Portofolio.count(),
      HasilTes.count(),
      PercobaanKuis.count(),
      PerguruanTinggi.findAll({
        include: [{ model: Mahasiswa, as: 'mahasiswaList', attributes: ['id'] }],
      }),
      KategoriSkill.findAll({
        order: [['urutan', 'ASC']],
        include: [{ model: Skill, as: 'skills', attributes: ['id'] }],
      }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          total_mahasiswa: totalMahasiswa,
          total_mentor: totalMentor,
          total_kategori: totalKategori,
          total_skill: totalSkill,
          total_materi: totalMateri,
          total_tes: totalTes,
          total_kuis: totalKuis,
          total_portofolio: totalPortofolio,
          total_hasil_tes: totalHasilTes,
          total_percobaan_kuis: totalPercobaanKuis,
        },
        grafik_penggunaan: [
          { modul: 'Tes Kemampuan', jumlah: totalHasilTes },
          { modul: 'Percobaan Kuis', jumlah: totalPercobaanKuis },
          { modul: 'Portofolio', jumlah: totalPortofolio },
          { modul: 'Materi', jumlah: totalMateri },
        ],
        distribusi_kampus: ptStats.map((pt) => ({
          nama: pt.singkatan || pt.nama_pt,
          jumlah_mahasiswa: pt.mahasiswaList?.length || 0,
        })),
        distribusi_kategori: kategoriStats.map((k) => ({
          nama: k.nama_kategori,
          jumlah_skill: k.skills?.length || 0,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

// 1. Users & Mentors
async function listUsers(req, res, next) {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      include: [
        { model: Mahasiswa, as: 'mahasiswa', include: [{ model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan'] }] },
        { model: Mentor, as: 'mentor', include: [{ model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan'] }] },
      ],
      order: [['id', 'ASC']],
    });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { nama_lengkap, email, password, role, perguruan_tinggi_id, nim, program_studi, semester, keahlian_utama, instansi, jabatan } = req.body;
    if (!nama_lengkap || !email || !password || !role) {
      throw new AppError('Nama, email, password, dan role wajib diisi.', 400);
    }

    const hash = await bcrypt.hash(String(password), 10);
    const created = await sequelize.transaction(async (transaction) => {
      const user = await User.create({
        nama_lengkap: String(nama_lengkap).trim(),
        email: String(email).trim().toLowerCase(),
        password_hash: hash,
        role,
        is_active: true,
      }, { transaction });

      if (role === 'mahasiswa') {
        if (!perguruan_tinggi_id || !nim || !program_studi) {
          throw new AppError('Data perguruan tinggi, NIM, dan program studi wajib untuk role mahasiswa.', 400);
        }
        await Mahasiswa.create({
          user_id: user.id,
          perguruan_tinggi_id: Number(perguruan_tinggi_id),
          nim: String(nim).trim(),
          program_studi: String(program_studi).trim(),
          semester: Number(semester || 1),
        }, { transaction });
      } else if (role === 'mentor') {
        await Mentor.create({
          user_id: user.id,
          perguruan_tinggi_id: perguruan_tinggi_id ? Number(perguruan_tinggi_id) : null,
          keahlian_utama: keahlian_utama || 'Kompetensi Lintas Bidang',
          instansi: instansi || null,
          jabatan: jabatan || null,
          is_verified: true,
        }, { transaction });
      }
      return user;
    });

    res.status(201).json({ success: true, message: 'Pengguna berhasil ditambahkan.', data: { id: created.id, email: created.email, role: created.role } });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const user = await User.findByPk(Number(req.params.id));
    if (!user) throw new AppError('Pengguna tidak ditemukan.', 404);

    const { nama_lengkap, is_active, is_verified, keahlian_utama, instansi } = req.body;
    await user.update({
      ...(nama_lengkap ? { nama_lengkap } : {}),
      ...(is_active !== undefined ? { is_active: Boolean(is_active) } : {}),
    });

    if (user.role === 'mentor') {
      const mentorUpdate = {};
      if (is_verified !== undefined) mentorUpdate.is_verified = Boolean(is_verified);
      if (keahlian_utama) mentorUpdate.keahlian_utama = keahlian_utama;
      if (instansi !== undefined) mentorUpdate.instansi = instansi;
      if (Object.keys(mentorUpdate).length > 0) {
        await Mentor.update(mentorUpdate, { where: { user_id: user.id } });
      }
    }

    res.json({ success: true, message: 'Data pengguna diperbarui.' });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (id === req.user.id) {
      throw new AppError('Tidak dapat menghapus akun admin yang sedang login.', 400);
    }
    const user = await User.findByPk(id);
    if (!user) throw new AppError('Pengguna tidak ditemukan.', 404);
    await user.destroy();
    res.json({ success: true, message: 'Pengguna berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 2. Perguruan Tinggi
async function listPt(req, res, next) {
  try {
    const list = await PerguruanTinggi.findAll({ order: [['nama_pt', 'ASC']] });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createPt(req, res, next) {
  try {
    const { kode_pt, nama_pt, singkatan, jenis, kota, provinsi, website } = req.body;
    if (!nama_pt) throw new AppError('Nama perguruan tinggi wajib diisi.', 400);
    const created = await PerguruanTinggi.create({ kode_pt: kode_pt || null, nama_pt, singkatan, jenis: jenis || 'universitas', kota, provinsi, website });
    res.status(201).json({ success: true, message: 'Perguruan tinggi ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function updatePt(req, res, next) {
  try {
    const row = await PerguruanTinggi.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Perguruan tinggi tidak ditemukan.', 404);
    await row.update(req.body);
    res.json({ success: true, message: 'Perguruan tinggi diperbarui.', data: row });
  } catch (err) {
    next(err);
  }
}

async function deletePt(req, res, next) {
  try {
    const row = await PerguruanTinggi.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Perguruan tinggi tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Perguruan tinggi dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 3. Kategori Skill & Skill & Prasyarat
async function listKategori(req, res, next) {
  try {
    const list = await KategoriSkill.findAll({
      order: [['urutan', 'ASC'], ['id', 'ASC']],
      include: [{ model: Skill, as: 'skills' }],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createKategori(req, res, next) {
  try {
    const { nama_kategori, deskripsi, ikon, urutan } = req.body;
    if (!nama_kategori) throw new AppError('Nama kategori wajib diisi.', 400);
    const created = await KategoriSkill.create({
      nama_kategori,
      slug: `${slugify(nama_kategori)}-${Date.now().toString().slice(-4)}`,
      deskripsi,
      ikon: ikon || 'Layers',
      urutan: Number(urutan || 0),
    });
    res.status(201).json({ success: true, message: 'Kategori skill ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function updateKategori(req, res, next) {
  try {
    const row = await KategoriSkill.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Kategori tidak ditemukan.', 404);
    await row.update(req.body);
    res.json({ success: true, message: 'Kategori skill diperbarui.', data: row });
  } catch (err) {
    next(err);
  }
}

async function deleteKategori(req, res, next) {
  try {
    const row = await KategoriSkill.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Kategori tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Kategori skill dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function listSkills(req, res, next) {
  try {
    const list = await Skill.findAll({
      include: [
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        {
          model: SkillPrasyarat,
          as: 'prasyaratItems',
          include: [{ model: Skill, as: 'prasyaratSkill', attributes: ['id', 'nama_skill'] }],
        },
      ],
      order: [['id', 'ASC']],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createSkill(req, res, next) {
  try {
    const { kategori_id, nama_skill, deskripsi, tingkat_dasar, target_skor_sistem } = req.body;
    if (!kategori_id || !nama_skill) throw new AppError('Kategori dan nama skill wajib diisi.', 400);
    const created = await Skill.create({
      kategori_id: Number(kategori_id),
      nama_skill,
      slug: `${slugify(nama_skill)}-${Date.now().toString().slice(-4)}`,
      deskripsi,
      tingkat_dasar: tingkat_dasar || 'dasar',
      target_skor_sistem: Number(target_skor_sistem || 75),
    });
    res.status(201).json({ success: true, message: 'Skill ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function updateSkill(req, res, next) {
  try {
    const row = await Skill.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Skill tidak ditemukan.', 404);
    await row.update(req.body);
    res.json({ success: true, message: 'Skill diperbarui.', data: row });
  } catch (err) {
    next(err);
  }
}

async function deleteSkill(req, res, next) {
  try {
    const row = await Skill.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Skill tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Skill dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function createPrasyarat(req, res, next) {
  try {
    const { skill_id, prasyarat_skill_id, skor_minimum, wajib } = req.body;
    if (!skill_id || !prasyarat_skill_id || Number(skill_id) === Number(prasyarat_skill_id)) {
      throw new AppError('Skill dan prasyarat harus valid dan tidak boleh sama.', 400);
    }
    const created = await SkillPrasyarat.create({
      skill_id: Number(skill_id),
      prasyarat_skill_id: Number(prasyarat_skill_id),
      skor_minimum: Number(skor_minimum || 60),
      wajib: wajib !== undefined ? Boolean(wajib) : true,
    });
    res.status(201).json({ success: true, message: 'Prasyarat kompetensi ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deletePrasyarat(req, res, next) {
  try {
    const row = await SkillPrasyarat.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Prasyarat tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Prasyarat kompetensi dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 4. Materi
async function listMateri(req, res, next) {
  try {
    const list = await Materi.findAll({
      include: [
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        { model: Skill, as: 'skills', attributes: ['id', 'nama_skill'], through: { attributes: [] } },
      ],
      order: [['id', 'DESC']],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createMateri(req, res, next) {
  try {
    const { kategori_id, judul, deskripsi, konten, tipe_materi, tingkat_kesulitan, url_sumber, estimasi_menit, skill_ids } = req.body;
    if (!kategori_id || !judul) throw new AppError('Kategori dan judul materi wajib diisi.', 400);

    const created = await sequelize.transaction(async (transaction) => {
      const m = await Materi.create({
        kategori_id: Number(kategori_id),
        judul,
        slug: `${slugify(judul)}-${Date.now().toString().slice(-4)}`,
        deskripsi,
        konten,
        tipe_materi: tipe_materi || 'artikel',
        tingkat_kesulitan: tingkat_kesulitan || 'dasar',
        url_sumber: url_sumber || null,
        estimasi_menit: Number(estimasi_menit || 15),
        created_by: req.user.id,
      }, { transaction });

      if (Array.isArray(skill_ids) && skill_ids.length > 0) {
        await MateriSkill.bulkCreate(
          skill_ids.map((sid) => ({ materi_id: m.id, skill_id: Number(sid), relevansi_bobot: 1.00 })),
          { transaction }
        );
      }
      return m;
    });

    res.status(201).json({ success: true, message: 'Materi pembelajaran ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function updateMateri(req, res, next) {
  try {
    const row = await Materi.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Materi tidak ditemukan.', 404);
    const { skill_ids, ...fields } = req.body;

    await sequelize.transaction(async (transaction) => {
      await row.update(fields, { transaction });
      if (Array.isArray(skill_ids)) {
        await MateriSkill.destroy({ where: { materi_id: row.id }, transaction });
        if (skill_ids.length > 0) {
          await MateriSkill.bulkCreate(
            skill_ids.map((sid) => ({ materi_id: row.id, skill_id: Number(sid), relevansi_bobot: 1.00 })),
            { transaction }
          );
        }
      }
    });

    res.json({ success: true, message: 'Materi pembelajaran diperbarui.', data: row });
  } catch (err) {
    next(err);
  }
}

async function deleteMateri(req, res, next) {
  try {
    const row = await Materi.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Materi tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Materi pembelajaran dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 5. Tes Kemampuan & Soal Tes
async function listTes(req, res, next) {
  try {
    const list = await TesKemampuan.findAll({
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: KategoriSkill, as: 'kategori', attributes: ['id', 'nama_kategori'] },
        {
          model: SoalTes,
          as: 'soalList',
          include: [
            { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
            { model: OpsiJawabanTes, as: 'opsiList' },
          ],
        },
      ],
      order: [['id', 'DESC']],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createTes(req, res, next) {
  try {
    const { skill_id, kategori_id, judul, deskripsi, tingkat, durasi_menit, passing_score } = req.body;
    if (!judul) throw new AppError('Judul tes wajib diisi.', 400);
    const created = await TesKemampuan.create({
      skill_id: skill_id ? Number(skill_id) : null,
      kategori_id: kategori_id ? Number(kategori_id) : null,
      judul,
      deskripsi,
      tingkat: tingkat || 'campuran',
      durasi_menit: Number(durasi_menit || 30),
      passing_score: Number(passing_score || 70),
      created_by: req.user.id,
    });
    res.status(201).json({ success: true, message: 'Tes kemampuan ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deleteTes(req, res, next) {
  try {
    const row = await TesKemampuan.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Tes tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Tes kemampuan dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function addSoalTes(req, res, next) {
  try {
    const tesId = Number(req.params.tesId);
    const { skill_id, pertanyaan, tingkat_kesulitan, bobot_nilai, pembahasan, opsi } = req.body;
    if (!skill_id || !pertanyaan || !Array.isArray(opsi) || opsi.length < 2) {
      throw new AppError('Skill, pertanyaan, dan minimal 2 opsi jawaban wajib diisi.', 400);
    }

    const created = await sequelize.transaction(async (transaction) => {
      const count = await SoalTes.count({ where: { tes_id: tesId }, transaction });
      const soal = await SoalTes.create({
        tes_id: tesId,
        skill_id: Number(skill_id),
        pertanyaan,
        tingkat_kesulitan: tingkat_kesulitan || 'dasar',
        bobot_nilai: Number(bobot_nilai || 1),
        urutan: count + 1,
        pembahasan: pembahasan || null,
      }, { transaction });

      await OpsiJawabanTes.bulkCreate(
        opsi.map((o, idx) => ({
          soal_id: soal.id,
          label: o.label || String.fromCharCode(65 + idx),
          teks_opsi: o.teks_opsi,
          is_benar: Boolean(o.is_benar),
        })),
        { transaction }
      );
      return soal;
    });

    res.status(201).json({ success: true, message: 'Soal tes ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deleteSoalTes(req, res, next) {
  try {
    const row = await SoalTes.findByPk(Number(req.params.soalId));
    if (!row) throw new AppError('Soal tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Soal tes dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 6. Kuis & Soal Kuis
async function listKuis(req, res, next) {
  try {
    const list = await Kuis.findAll({
      include: [
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
        { model: Materi, as: 'materi', attributes: ['id', 'judul'] },
        { model: SoalKuis, as: 'soalList', include: [{ model: OpsiJawabanKuis, as: 'opsiList' }] },
      ],
      order: [['id', 'DESC']],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createKuis(req, res, next) {
  try {
    const { materi_id, skill_id, judul, deskripsi, tingkat_kesulitan, durasi_menit, passing_score } = req.body;
    if (!skill_id || !judul) throw new AppError('Skill dan judul kuis wajib diisi.', 400);
    const created = await Kuis.create({
      materi_id: materi_id ? Number(materi_id) : null,
      skill_id: Number(skill_id),
      judul,
      deskripsi,
      tingkat_kesulitan: tingkat_kesulitan || 'dasar',
      durasi_menit: Number(durasi_menit || 15),
      passing_score: Number(passing_score || 70),
      created_by: req.user.id,
    });
    res.status(201).json({ success: true, message: 'Kuis ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deleteKuis(req, res, next) {
  try {
    const row = await Kuis.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Kuis tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Kuis dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function addSoalKuis(req, res, next) {
  try {
    const kuisId = Number(req.params.kuisId);
    const { pertanyaan, bobot_nilai, pembahasan, opsi } = req.body;
    if (!pertanyaan || !Array.isArray(opsi) || opsi.length < 2) {
      throw new AppError('Pertanyaan dan minimal 2 opsi jawaban wajib diisi.', 400);
    }

    const created = await sequelize.transaction(async (transaction) => {
      const count = await SoalKuis.count({ where: { kuis_id: kuisId }, transaction });
      const soal = await SoalKuis.create({
        kuis_id: kuisId,
        pertanyaan,
        bobot_nilai: Number(bobot_nilai || 1),
        urutan: count + 1,
        pembahasan: pembahasan || null,
      }, { transaction });

      await OpsiJawabanKuis.bulkCreate(
        opsi.map((o, idx) => ({
          soal_kuis_id: soal.id,
          label: o.label || String.fromCharCode(65 + idx),
          teks_opsi: o.teks_opsi,
          is_benar: Boolean(o.is_benar),
        })),
        { transaction }
      );
      return soal;
    });

    res.status(201).json({ success: true, message: 'Soal kuis ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deleteSoalKuis(req, res, next) {
  try {
    const row = await SoalKuis.findByPk(Number(req.params.soalId));
    if (!row) throw new AppError('Soal kuis tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Soal kuis dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 7. Kriteria Penilaian Portofolio
async function listKriteria(req, res, next) {
  try {
    const list = await KriteriaPenilaian.findAll({ order: [['id', 'ASC']] });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createKriteria(req, res, next) {
  try {
    const { nama_kriteria, deskripsi, bobot_persen, skor_maksimal } = req.body;
    if (!nama_kriteria) throw new AppError('Nama kriteria wajib diisi.', 400);
    const created = await KriteriaPenilaian.create({
      nama_kriteria,
      deskripsi,
      bobot_persen: Number(bobot_persen || 25),
      skor_maksimal: Number(skor_maksimal || 100),
    });
    res.status(201).json({ success: true, message: 'Kriteria penilaian ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function updateKriteria(req, res, next) {
  try {
    const row = await KriteriaPenilaian.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Kriteria tidak ditemukan.', 404);
    await row.update(req.body);
    res.json({ success: true, message: 'Kriteria penilaian diperbarui.', data: row });
  } catch (err) {
    next(err);
  }
}

async function deleteKriteria(req, res, next) {
  try {
    const row = await KriteriaPenilaian.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Kriteria tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Kriteria penilaian dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 8. Chatbot FAQ & Intent
async function listChatbotKnowledge(req, res, next) {
  try {
    const [faqs, intents] = await Promise.all([
      ChatbotFaq.findAll({ include: [{ model: ChatbotIntent, as: 'intent', attributes: ['id', 'nama_intent'] }], order: [['id', 'DESC']] }),
      ChatbotIntent.findAll({ order: [['prioritas', 'ASC']] }),
    ]);
    res.json({ success: true, data: { faqs, intents } });
  } catch (err) {
    next(err);
  }
}

async function createFaq(req, res, next) {
  try {
    const { intent_id, pertanyaan, jawaban, kata_kunci, kategori } = req.body;
    if (!pertanyaan || !jawaban) throw new AppError('Pertanyaan dan jawaban FAQ wajib diisi.', 400);
    const created = await ChatbotFaq.create({
      intent_id: intent_id ? Number(intent_id) : null,
      pertanyaan,
      jawaban,
      kata_kunci: kata_kunci || '',
      kategori: kategori || 'umum',
    });
    res.status(201).json({ success: true, message: 'FAQ chatbot ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deleteFaq(req, res, next) {
  try {
    const row = await ChatbotFaq.findByPk(Number(req.params.id));
    if (!row) throw new AppError('FAQ tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'FAQ dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function createIntent(req, res, next) {
  try {
    const { nama_intent, deskripsi, kata_kunci, contoh_pertanyaan, handler_key, prioritas } = req.body;
    if (!nama_intent || !kata_kunci || !handler_key) {
      throw new AppError('Nama intent, kata kunci, dan handler_key wajib diisi.', 400);
    }
    const created = await ChatbotIntent.create({
      nama_intent,
      deskripsi,
      kata_kunci: Array.isArray(kata_kunci) ? JSON.stringify(kata_kunci) : kata_kunci,
      contoh_pertanyaan,
      handler_key,
      prioritas: Number(prioritas || 10),
    });
    res.status(201).json({ success: true, message: 'Intent chatbot ditambahkan.', data: created });
  } catch (err) {
    next(err);
  }
}

async function deleteIntent(req, res, next) {
  try {
    const row = await ChatbotIntent.findByPk(Number(req.params.id));
    if (!row) throw new AppError('Intent tidak ditemukan.', 404);
    await row.destroy();
    res.json({ success: true, message: 'Intent dihapus.' });
  } catch (err) {
    next(err);
  }
}

// 9. Penilaian Portofolio Otomatis (Dikelola Admin)
async function listAllPortofolio(req, res, next) {
  try {
    const list = await Portofolio.findAll({
      include: [
        {
          model: Mahasiswa,
          as: 'mahasiswa',
          include: [
            { model: User, as: 'user', attributes: ['id', 'nama_lengkap', 'email'] },
            { model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan'] },
          ],
        },
        { model: Skill, as: 'skill', attributes: ['id', 'nama_skill'] },
      ],
      order: [['tanggal_unggah', 'DESC']],
    });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

function computeAutoPortfolioScore(porto, activeKriteria) {
  const baseWeight = activeKriteria.reduce((sum, k) => sum + Number(k.bobot_persen || 0), 0) || 100;
  let score = 62;
  if (porto.tautan_eksternal && porto.tautan_eksternal.trim()) score += 13;
  if (porto.deskripsi && porto.deskripsi.trim().length >= 80) score += 12;
  if (porto.files && porto.files.length > 0) score += 13;
  // Normalisasi ringan sesuai ketersediaan kriteria aktif
  const factor = Math.min(1.05, Math.max(0.9, baseWeight / 100));
  return Math.min(98, Math.round(score * factor * 100) / 100);
}

async function recalculateAllPortfolios(req, res, next) {
  try {
    const { FilePortofolio } = require('../models');
    const [portfolios, activeKriteria] = await Promise.all([
      Portofolio.findAll({ include: [{ model: FilePortofolio, as: 'files' }] }),
      KriteriaPenilaian.findAll({ where: { is_active: true } }),
    ]);

    const touchedMhsSkills = new Set();

    await sequelize.transaction(async (transaction) => {
      for (const p of portfolios) {
        const autoScore = computeAutoPortfolioScore(p, activeKriteria);
        await p.update(
          {
            skor_sistem: autoScore,
            skor_akhir: autoScore,
            status_penilaian: 'dinilai_sistem',
          },
          { transaction }
        );
        touchedMhsSkills.add(`${p.mahasiswa_id}:${p.skill_id}`);
      }

      for (const key of touchedMhsSkills) {
        const [mId, sId] = key.split(':').map(Number);
        await recalculateSkillCompetency({
          mahasiswaId: mId,
          skillId: sId,
          sumberEvaluasi: 'portofolio_sistem',
          catatan: 'Evaluasi otomatis portofolio oleh sistem (Admin)',
          recordHistory: true,
          transaction,
        });
        await regenerateAdaptiveLearningPath({
          mahasiswaId: mId,
          alasanPembaruan: 'Pembaruan otomatis penilaian portofolio oleh Admin.',
          transaction,
        });
      }
    });

    res.json({
      success: true,
      message: `${portfolios.length} portofolio berhasil dievaluasi ulang secara otomatis.`,
    });
  } catch (err) {
    next(err);
  }
}

async function updatePortofolioScore(req, res, next) {
  try {
    const porto = await Portofolio.findByPk(Number(req.params.id));
    if (!porto) throw new AppError('Portofolio tidak ditemukan.', 404);

    const skor = Number(req.body.skor_sistem);
    if (Number.isNaN(skor) || skor < 0 || skor > 100) {
      throw new AppError('Skor portofolio harus antara 0 hingga 100.', 400);
    }

    await sequelize.transaction(async (transaction) => {
      await porto.update(
        {
          skor_sistem: skor,
          skor_akhir: skor,
          status_penilaian: req.body.status_penilaian || 'dinilai_sistem',
        },
        { transaction }
      );

      await recalculateSkillCompetency({
        mahasiswaId: porto.mahasiswa_id,
        skillId: porto.skill_id,
        sumberEvaluasi: 'portofolio_sistem',
        referensiId: porto.id,
        catatan: `Penyesuaian nilai portofolio "${porto.judul}" oleh Admin`,
        recordHistory: true,
        transaction,
      });

      await regenerateAdaptiveLearningPath({
        mahasiswaId: porto.mahasiswa_id,
        alasanPembaruan: `Pembaruan nilai portofolio "${porto.judul}" oleh Admin.`,
        transaction,
      });
    });

    res.json({ success: true, message: 'Skor portofolio berhasil diperbarui.', data: porto });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAdminDashboard,
  listUsers, createUser, updateUser, deleteUser,
  listPt, createPt, updatePt, deletePt,
  listKategori, createKategori, updateKategori, deleteKategori,
  listSkills, createSkill, updateSkill, deleteSkill,
  createPrasyarat, deletePrasyarat,
  listMateri, createMateri, updateMateri, deleteMateri,
  listTes, createTes, deleteTes, addSoalTes, deleteSoalTes,
  listKuis, createKuis, deleteKuis, addSoalKuis, deleteSoalKuis,
  listKriteria, createKriteria, updateKriteria, deleteKriteria,
  listChatbotKnowledge, createFaq, deleteFaq, createIntent, deleteIntent,
  listAllPortofolio, recalculateAllPortfolios, updatePortofolioScore,
};
