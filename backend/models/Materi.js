const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Materi = sequelize.define('Materi', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  kategori_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  judul: { type: DataTypes.STRING(200), allowNull: false },
  slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  konten: { type: DataTypes.TEXT('long'), allowNull: true },
  tipe_materi: { type: DataTypes.ENUM('artikel', 'video', 'dokumen', 'tautan'), allowNull: false, defaultValue: 'artikel' },
  tingkat_kesulitan: { type: DataTypes.ENUM('dasar', 'menengah', 'lanjut'), allowNull: false, defaultValue: 'dasar' },
  url_sumber: { type: DataTypes.STRING(500), allowNull: true },
  file_path: { type: DataTypes.STRING(500), allowNull: true },
  estimasi_menit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 15 },
  urutan: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
}, { tableName: 'materi' });

module.exports = Materi;
