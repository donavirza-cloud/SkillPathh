const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Kuis = sequelize.define('Kuis', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  materi_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  judul: { type: DataTypes.STRING(200), allowNull: false },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  tingkat_kesulitan: { type: DataTypes.ENUM('dasar', 'menengah', 'lanjut'), allowNull: false, defaultValue: 'dasar' },
  durasi_menit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 15 },
  passing_score: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 70.00 },
  is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
}, { tableName: 'kuis' });

module.exports = Kuis;
