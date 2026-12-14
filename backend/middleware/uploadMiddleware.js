const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { AppError } = require('./errorHandler');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'portofolio');
const AVATAR_DIR = path.join(__dirname, '..', 'uploads', 'avatars');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'application/x-zip-compressed',
]);

const ALLOWED_EXTS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.gif',
  '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.zip',
]);

const AVATAR_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const AVATAR_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, `${safeBase}_${uniqueSuffix}${ext}`);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, AVATAR_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const userId = req.user?.id || 'user';
    cb(null, `avatar_${userId}_${Date.now()}${ext}`);
  },
});

const maxMb = Number(process.env.MAX_FILE_SIZE_MB || 5);

const uploadPortfolioFiles = multer({
  storage,
  limits: {
    fileSize: maxMb * 1024 * 1024,
    files: 3,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIMES.has(file.mimetype) || !ALLOWED_EXTS.has(ext)) {
      return cb(new AppError('Jenis file tidak didukung. Gunakan JPG, PNG, WEBP, PDF, DOC/DOCX, PPT/PPTX, atau ZIP.', 400));
    }
    return cb(null, true);
  },
});

const uploadAvatarFile = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 3 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!AVATAR_MIMES.has(file.mimetype) || !AVATAR_EXTS.has(ext)) {
      return cb(new AppError('Foto profil harus berupa gambar JPG, PNG, WEBP, atau GIF (maks 3 MB).', 400));
    }
    return cb(null, true);
  },
});

module.exports = { uploadPortfolioFiles, uploadAvatarFile, UPLOAD_DIR, AVATAR_DIR };
