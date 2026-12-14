const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const KategoriSkill = sequelize.define('KategoriSkill', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nama_kategori: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  ikon: { type: DataTypes.STRING(60), allowNull: true },
  urutan: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'kategori_skill' });

module.exports = KategoriSkill;
