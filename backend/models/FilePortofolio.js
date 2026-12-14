const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FilePortofolio = sequelize.define('FilePortofolio', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  portofolio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  nama_file_asli: { type: DataTypes.STRING(255), allowNull: false },
  nama_file_simpan: { type: DataTypes.STRING(255), allowNull: false },
  file_path: { type: DataTypes.STRING(500), allowNull: false },
  mime_type: { type: DataTypes.STRING(100), allowNull: false },
  ukuran_byte: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
}, { tableName: 'file_portofolio' });

module.exports = FilePortofolio;
