const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HasilKompetensi = sequelize.define('HasilKompetensi', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skor_tes: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_kuis: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_portofolio_sistem: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_portofolio_mentor: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_portofolio_gabungan: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_akhir: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 },
  target_skor: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 75.00 },
  gap_skor: { type: DataTypes.DECIMAL(6, 2), allowNull: false, defaultValue: 0.00 },
  status_kompetensi: {
    type: DataTypes.ENUM('perlu_ditingkatkan', 'berkembang', 'baik', 'sangat_baik'),
    allowNull: false,
    defaultValue: 'perlu_ditingkatkan',
  },
  terakhir_dihitung: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: 'hasil_kompetensi' });

module.exports = HasilKompetensi;
