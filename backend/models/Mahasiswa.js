const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Mahasiswa = sequelize.define('Mahasiswa', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
  perguruan_tinggi_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  nim: { type: DataTypes.STRING(50), allowNull: false },
  program_studi: { type: DataTypes.STRING(150), allowNull: false },
  semester: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 1 },
  bio: { type: DataTypes.TEXT, allowNull: true },
  minat_karir: { type: DataTypes.STRING(200), allowNull: true },
  target_skor_default: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 75.00 },
}, { tableName: 'mahasiswa' });

module.exports = Mahasiswa;
