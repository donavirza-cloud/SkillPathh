const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const { sequelize, Sequelize, User, Mahasiswa, Mentor, PerguruanTinggi } = require('../models');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../middleware/errorHandler');

const SALT_ROUNDS = 10;

async function resolvePerguruanTinggi({ perguruan_tinggi_id, nama_pt_manual, jenis_pt_manual, kota_pt_manual }, transaction) {
  if (perguruan_tinggi_id && String(perguruan_tinggi_id) !== 'other') {
    const pt = await PerguruanTinggi.findOne({
      where: { id: Number(perguruan_tinggi_id), is_active: true },
      transaction,
    });
    if (!pt) {
      throw new AppError('Perguruan tinggi tidak ditemukan atau tidak aktif.', 404);
    }
    return pt;
  }

  const manualName = String(nama_pt_manual || '').trim();
  if (!manualName || manualName.length < 3) {
    throw new AppError('Nama perguruan tinggi wajib diketik (minimal 3 karakter) jika memilih Other.', 400);
  }

  const existing = await PerguruanTinggi.findOne({
    where: Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('nama_pt')), manualName.toLowerCase()),
    transaction,
  });
  if (existing) {
    return existing;
  }

  const allowedJenis = ['universitas', 'institut', 'politeknik', 'sekolah_tinggi', 'akademi'];
  const jenis = allowedJenis.includes(jenis_pt_manual) ? jenis_pt_manual : 'universitas';

  return PerguruanTinggi.create(
    {
      nama_pt: manualName,
      jenis,
      kota: kota_pt_manual ? String(kota_pt_manual).trim() : null,
      is_active: true,
    },
    { transaction }
  );
}

function sanitizeUser(userInstance) {
  const plain = userInstance.get ? userInstance.get({ plain: true }) : { ...userInstance };
  delete plain.password_hash;
  return plain;
}

async function fetchFullUser(userId) {
  return User.findByPk(userId, {
    attributes: { exclude: ['password_hash'] },
    include: [
      {
        model: Mahasiswa,
        as: 'mahasiswa',
        include: [{ model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan', 'kota'] }],
      },
      {
        model: Mentor,
        as: 'mentor',
        include: [{ model: PerguruanTinggi, as: 'perguruanTinggi', attributes: ['id', 'nama_pt', 'singkatan'] }],
      },
    ],
  });
}

async function register(req, res, next) {
  try {
    const {
      nama_lengkap,
      email,
      password,
      konfirmasi_password,
      perguruan_tinggi_id,
      nama_pt_manual,
      jenis_pt_manual,
      kota_pt_manual,
      nim,
      program_studi,
      semester,
    } = req.body;

    if (!nama_lengkap || !email || !password || (!perguruan_tinggi_id && !nama_pt_manual) || !nim || !program_studi) {
      throw new AppError('Seluruh field wajib registrasi harus diisi.', 400);
    }

    const emailClean = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      throw new AppError('Format email tidak valid.', 400);
    }

    if (String(password).length < 6) {
      throw new AppError('Password minimal 6 karakter.', 400);
    }

    if (konfirmasi_password !== undefined && password !== konfirmasi_password) {
      throw new AppError('Konfirmasi password tidak cocok.', 400);
    }

    const semesterNum = Number(semester || 1);
    if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 14) {
      throw new AppError('Semester harus berupa angka antara 1 sampai 14.', 400);
    }

    const existingEmail = await User.findOne({ where: { email: emailClean } });
    if (existingEmail) {
      throw new AppError('Email sudah terdaftar. Silakan gunakan email lain atau login.', 409);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const createdUser = await sequelize.transaction(async (transaction) => {
      const pt = await resolvePerguruanTinggi(
        { perguruan_tinggi_id, nama_pt_manual, jenis_pt_manual, kota_pt_manual },
        transaction
      );

      const existingNim = await Mahasiswa.findOne({
        where: { perguruan_tinggi_id: pt.id, nim: String(nim).trim() },
        transaction,
      });
      if (existingNim) {
        throw new AppError('NIM tersebut sudah terdaftar pada perguruan tinggi yang dipilih.', 409);
      }

      const user = await User.create({
        nama_lengkap: String(nama_lengkap).trim(),
        email: emailClean,
        password_hash: passwordHash,
        role: 'mahasiswa',
        is_active: true,
        last_login_at: new Date(),
      }, { transaction });

      await Mahasiswa.create({
        user_id: user.id,
        perguruan_tinggi_id: pt.id,
        nim: String(nim).trim(),
        program_studi: String(program_studi).trim(),
        semester: semesterNum,
        target_skor_default: 75.00,
      }, { transaction });

      return user;
    });

    const fullUser = await fetchFullUser(createdUser.id);
    const token = signToken({ userId: fullUser.id, role: fullUser.role });

    res.status(201).json({
      success: true,
      message: 'Registrasi mahasiswa berhasil.',
      data: {
        token,
        user: sanitizeUser(fullUser),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password, expected_role } = req.body;
    if (!email || !password) {
      throw new AppError('Email dan password wajib diisi.', 400);
    }

    const emailClean = String(email).trim().toLowerCase();
    const user = await User.findOne({ where: { email: emailClean } });
    if (!user) {
      throw new AppError('Email atau password salah.', 401);
    }

    if (!user.is_active) {
      throw new AppError('Akun Anda sedang dinonaktifkan. Hubungi administrator.', 403);
    }

    const isMatch = await bcrypt.compare(String(password), user.password_hash);
    if (!isMatch) {
      throw new AppError('Email atau password salah.', 401);
    }

    if (expected_role && user.role !== expected_role) {
      throw new AppError(
        expected_role === 'admin'
          ? 'Akses ditolak. Halaman ini khusus untuk login Administrator.'
          : 'Halaman ini khusus untuk login Mahasiswa. Silakan gunakan halaman login Administrator.',
        403
      );
    }

    await user.update({ last_login_at: new Date() });

    const fullUser = await fetchFullUser(user.id);
    const token = signToken({ userId: fullUser.id, role: fullUser.role });

    res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        user: sanitizeUser(fullUser),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    res.json({
      success: true,
      data: sanitizeUser(req.user),
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { nama_lengkap, perguruan_tinggi_id, nama_pt_manual, jenis_pt_manual, kota_pt_manual, nim, program_studi, semester, bio, minat_karir, keahlian_utama, instansi, jabatan, pengalaman_tahun, linkedin_url } = req.body;

    await sequelize.transaction(async (transaction) => {
      if (nama_lengkap) {
        await User.update(
          { nama_lengkap: String(nama_lengkap).trim() },
          { where: { id: req.user.id }, transaction }
        );
      }

      if (req.user.role === 'mahasiswa' && req.mahasiswaId) {
        const updateMhs = {};
        if (perguruan_tinggi_id || nama_pt_manual) {
          const pt = await resolvePerguruanTinggi(
            { perguruan_tinggi_id, nama_pt_manual, jenis_pt_manual, kota_pt_manual },
            transaction
          );
          updateMhs.perguruan_tinggi_id = pt.id;
        }
        if (nim) updateMhs.nim = String(nim).trim();
        if (program_studi) updateMhs.program_studi = String(program_studi).trim();
        if (semester !== undefined) updateMhs.semester = Number(semester);
        if (bio !== undefined) updateMhs.bio = bio;
        if (minat_karir !== undefined) updateMhs.minat_karir = minat_karir;

        if (Object.keys(updateMhs).length > 0) {
          await Mahasiswa.update(updateMhs, { where: { id: req.mahasiswaId }, transaction });
        }
      } else if (req.user.role === 'mentor' && req.mentorId) {
        const updateMentor = {};
        if (keahlian_utama) updateMentor.keahlian_utama = String(keahlian_utama).trim();
        if (instansi !== undefined) updateMentor.instansi = instansi;
        if (jabatan !== undefined) updateMentor.jabatan = jabatan;
        if (pengalaman_tahun !== undefined) updateMentor.pengalaman_tahun = Number(pengalaman_tahun);
        if (bio !== undefined) updateMentor.bio = bio;
        if (linkedin_url !== undefined) updateMentor.linkedin_url = linkedin_url;

        if (Object.keys(updateMentor).length > 0) {
          await Mentor.update(updateMentor, { where: { id: req.mentorId }, transaction });
        }
      }
    });

    const updated = await fetchFullUser(req.user.id);
    res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { password_lama, password_baru, konfirmasi_password } = req.body;
    if (!password_lama || !password_baru) {
      throw new AppError('Password lama dan password baru wajib diisi.', 400);
    }
    if (String(password_baru).length < 6) {
      throw new AppError('Password baru minimal 6 karakter.', 400);
    }
    if (konfirmasi_password !== undefined && password_baru !== konfirmasi_password) {
      throw new AppError('Konfirmasi password baru tidak cocok.', 400);
    }

    const user = await User.findByPk(req.user.id);
    const valid = await bcrypt.compare(String(password_lama), user.password_hash);
    if (!valid) {
      throw new AppError('Password lama tidak sesuai.', 400);
    }

    const hash = await bcrypt.hash(String(password_baru), SALT_ROUNDS);
    await user.update({ password_hash: hash });

    res.json({
      success: true,
      message: 'Password berhasil diubah.',
    });
  } catch (err) {
    next(err);
  }
}

async function uploadAvatar(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('Pilih file foto profil terlebih dahulu.', 400);
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      throw new AppError('Pengguna tidak ditemukan.', 404);
    }

    const oldAvatar = user.avatar_url;
    const newAvatarUrl = `/uploads/avatars/${req.file.filename}`;
    await user.update({ avatar_url: newAvatarUrl });

    if (oldAvatar && oldAvatar.startsWith('/uploads/avatars/')) {
      const oldPath = path.join(__dirname, '..', oldAvatar.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    const updated = await fetchFullUser(req.user.id);
    res.json({
      success: true,
      message: 'Foto profil berhasil diperbarui.',
      data: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
}

async function removeAvatar(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      throw new AppError('Pengguna tidak ditemukan.', 404);
    }

    const oldAvatar = user.avatar_url;
    await user.update({ avatar_url: null });

    if (oldAvatar && oldAvatar.startsWith('/uploads/avatars/')) {
      const oldPath = path.join(__dirname, '..', oldAvatar.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    const updated = await fetchFullUser(req.user.id);
    res.json({
      success: true,
      message: 'Foto profil berhasil dihapus.',
      data: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe, updateProfile, changePassword, uploadAvatar, removeAvatar };
