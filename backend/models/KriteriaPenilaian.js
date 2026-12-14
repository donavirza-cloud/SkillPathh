const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const KriteriaPenilaian = sequelize.define('KriteriaPenilaian', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nama_kriteria: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  bobot_persen: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 25.00 },
  skor_maksimal: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 100.00 },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'kriteria_penilaian' });

module.exports = KriteriaPenilaian;
