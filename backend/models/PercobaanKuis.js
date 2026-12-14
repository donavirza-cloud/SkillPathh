const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PercobaanKuis = sequelize.define('PercobaanKuis', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  kuis_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skor: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 },
  jumlah_benar: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  jumlah_soal: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  lulus: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  waktu_mulai: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  waktu_selesai: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'percobaan_kuis' });

module.exports = PercobaanKuis;
