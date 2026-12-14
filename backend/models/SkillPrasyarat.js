const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SkillPrasyarat = sequelize.define('SkillPrasyarat', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  prasyarat_skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skor_minimum: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 60.00 },
  wajib: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'skill_prasyarat' });

module.exports = SkillPrasyarat;
