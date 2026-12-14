const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TesKemampuan = sequelize.define('TesKemampuan', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  kategori_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  judul: { type: DataTypes.STRING(200), allowNull: false },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  tingkat: { type: DataTypes.ENUM('dasar', 'menengah', 'lanjut', 'campuran'), allowNull: false, defaultValue: 'campuran' },
  durasi_menit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 30 },
  passing_score: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 70.00 },
  is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
}, { tableName: 'tes_kemampuan' });

module.exports = TesKemampuan;
