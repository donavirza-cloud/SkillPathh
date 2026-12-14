const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PenilaianPortofolio = sequelize.define('PenilaianPortofolio', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  portofolio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  mentor_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skor_total: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 },
  komentar: { type: DataTypes.TEXT, allowNull: true },
  saran_perbaikan: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('selesai', 'revisi'), allowNull: false, defaultValue: 'selesai' },
  dinilai_pada: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: 'penilaian_portofolio' });

module.exports = PenilaianPortofolio;
