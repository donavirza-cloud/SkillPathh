const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RiwayatProgress = sequelize.define('RiwayatProgress', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  sumber_evaluasi: {
    type: DataTypes.ENUM('tes', 'kuis', 'portofolio_sistem', 'portofolio_mentor', 'penyesuaian'),
    allowNull: false,
  },
  referensi_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  skor_tes: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_kuis: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_portofolio: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_akhir: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  status_kompetensi: {
    type: DataTypes.ENUM('perlu_ditingkatkan', 'berkembang', 'baik', 'sangat_baik'),
    allowNull: false,
  },
  catatan: { type: DataTypes.STRING(255), allowNull: true },
  dicatat_pada: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: 'riwayat_progress' });

module.exports = RiwayatProgress;
