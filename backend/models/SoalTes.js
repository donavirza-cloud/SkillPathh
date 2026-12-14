const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SoalTes = sequelize.define('SoalTes', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  tes_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  pertanyaan: { type: DataTypes.TEXT, allowNull: false },
  tingkat_kesulitan: { type: DataTypes.ENUM('dasar', 'menengah', 'lanjut'), allowNull: false, defaultValue: 'dasar' },
  bobot_nilai: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 1.00 },
  urutan: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
  pembahasan: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'soal_tes' });

module.exports = SoalTes;
