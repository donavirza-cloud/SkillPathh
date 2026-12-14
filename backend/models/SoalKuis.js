const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SoalKuis = sequelize.define('SoalKuis', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  kuis_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  pertanyaan: { type: DataTypes.TEXT, allowNull: false },
  bobot_nilai: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 1.00 },
  urutan: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
  pembahasan: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'soal_kuis' });

module.exports = SoalKuis;
