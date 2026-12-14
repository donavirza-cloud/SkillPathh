const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Skill = sequelize.define('Skill', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  kategori_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  nama_skill: { type: DataTypes.STRING(120), allowNull: false },
  slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  tingkat_dasar: { type: DataTypes.ENUM('dasar', 'menengah', 'lanjut'), allowNull: false, defaultValue: 'dasar' },
  target_skor_sistem: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 75.00 },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'skill' });

module.exports = Skill;
