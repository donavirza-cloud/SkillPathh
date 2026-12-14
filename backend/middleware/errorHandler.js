class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan internal pada server.';
  let details = err.details || null;

  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'Data sudah terdaftar dan tidak boleh duplikat.';
    details = err.errors?.map((e) => ({ field: e.path, message: e.message })) || null;
  } else if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = 'Validasi data gagal.';
    details = err.errors?.map((e) => ({ field: e.path, message: e.message })) || null;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Sesi login tidak valid atau telah berakhir. Silakan login kembali.';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? `Ukuran file melebihi batas maksimal ${process.env.MAX_FILE_SIZE_MB || 5} MB.`
      : err.message;
  }

  if (statusCode >= 500) {
    console.error('[ErrorHandler]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = { AppError, notFoundHandler, errorHandler };
