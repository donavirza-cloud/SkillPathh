const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Mentor = sequelize.define('Mentor', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
  perguruan_tinggi_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  keahlian_utama: { type: DataTypes.STRING(150), allowNull: false },
  instansi: { type: DataTypes.STRING(150), allowNull: true },
  jabatan: { type: DataTypes.STRING(150), allowNull: true },
  pengalaman_tahun: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 1 },
  bio: { type: DataTypes.TEXT, allowNull: true },
  linkedin_url: { type: DataTypes.STRING(255), allowNull: true },
  is_verified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'mentor' });

module.exports = Mentor;
