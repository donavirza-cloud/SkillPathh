const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Portofolio = sequelize.define('Portofolio', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  judul: { type: DataTypes.STRING(200), allowNull: false },
  deskripsi: { type: DataTypes.TEXT, allowNull: false },
  tautan_eksternal: { type: DataTypes.STRING(500), allowNull: true },
  jenis_tautan: { type: DataTypes.ENUM('github', 'behance', 'youtube', 'website', 'lainnya'), allowNull: true },
  skor_sistem: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  skor_akhir: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  status_penilaian: {
    type: DataTypes.ENUM('menunggu', 'dinilai_sistem', 'dinilai_mentor', 'revisi'),
    allowNull: false,
    defaultValue: 'menunggu',
  },
  tanggal_unggah: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: 'portofolio' });

module.exports = Portofolio;
