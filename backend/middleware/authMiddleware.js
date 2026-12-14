const { verifyToken } = require('../utils/jwt');
const { User, Mahasiswa, Mentor, PerguruanTinggi } = require('../models');
const { AppError } = require('./errorHandler');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Autentikasi diperlukan. Token Bearer tidak ditemukan.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Token autentikasi kosong.', 401);
    }

    const decoded = verifyToken(token);
    const user = await User.findByPk(decoded.userId, {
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

    if (!user || !user.is_active) {
      throw new AppError('Akun tidak ditemukan atau sedang dinonaktifkan.', 401);
    }

    req.user = user;
    req.mahasiswaId = user.mahasiswa ? user.mahasiswa.id : null;
    req.mentorId = user.mentor ? user.mentor.id : null;
    next();
  } catch (err) {
    next(err);
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Autentikasi diperlukan.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Anda tidak memiliki hak akses untuk fitur ini.', 403));
    }
    return next();
  };
}

module.exports = { authenticate, authorizeRoles };
