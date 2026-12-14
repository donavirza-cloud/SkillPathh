const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PerguruanTinggi = sequelize.define('PerguruanTinggi', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  kode_pt: { type: DataTypes.STRING(30), allowNull: true, unique: true },
  nama_pt: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  singkatan: { type: DataTypes.STRING(30), allowNull: true },
  jenis: {
    type: DataTypes.ENUM('universitas', 'institut', 'politeknik', 'sekolah_tinggi', 'akademi'),
    allowNull: false,
    defaultValue: 'universitas',
  },
  kota: { type: DataTypes.STRING(100), allowNull: true },
  provinsi: { type: DataTypes.STRING(100), allowNull: true },
  website: { type: DataTypes.STRING(255), allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'perguruan_tinggi' });

module.exports = PerguruanTinggi;
