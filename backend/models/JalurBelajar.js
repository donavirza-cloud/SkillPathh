const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const JalurBelajar = sequelize.define('JalurBelajar', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  versi: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
  judul: { type: DataTypes.STRING(200), allowNull: false },
  ringkasan: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('aktif', 'arsip', 'selesai'), allowNull: false, defaultValue: 'aktif' },
  alasan_pembaruan: { type: DataTypes.STRING(255), allowNull: true },
  dibuat_pada: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: 'jalur_belajar' });

module.exports = JalurBelajar;
