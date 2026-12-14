const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DetailPenilaian = sequelize.define('DetailPenilaian', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  penilaian_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  kriteria_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skor: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 },
  catatan: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'detail_penilaian' });

module.exports = DetailPenilaian;
