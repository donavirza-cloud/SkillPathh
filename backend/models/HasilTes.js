const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HasilTes = sequelize.define('HasilTes', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  tes_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skor_total: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 },
  jumlah_benar: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  jumlah_soal: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  waktu_mulai: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  waktu_selesai: { type: DataTypes.DATE, allowNull: true },
  status: { type: DataTypes.ENUM('berlangsung', 'selesai'), allowNull: false, defaultValue: 'selesai' },
}, { tableName: 'hasil_tes' });

module.exports = HasilTes;
