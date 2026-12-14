const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DetailJalurBelajar = sequelize.define('DetailJalurBelajar', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  jalur_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  materi_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  urutan: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
  tingkat_kesulitan: { type: DataTypes.ENUM('dasar', 'menengah', 'lanjut'), allowNull: false, defaultValue: 'dasar' },
  status_materi: {
    type: DataTypes.ENUM('belum_mulai', 'sedang_dipelajari', 'selesai', 'dilewati'),
    allowNull: false,
    defaultValue: 'belum_mulai',
  },
  alasan_rekomendasi: { type: DataTypes.TEXT, allowNull: false },
  skor_gap_saat_itu: { type: DataTypes.DECIMAL(6, 2), allowNull: false, defaultValue: 0.00 },
  selesai_pada: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'detail_jalur_belajar' });

module.exports = DetailJalurBelajar;
