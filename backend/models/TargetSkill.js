const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TargetSkill = sequelize.define('TargetSkill', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  mahasiswa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  target_skor: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 80.00 },
  prioritas: { type: DataTypes.ENUM('rendah', 'sedang', 'tinggi'), allowNull: false, defaultValue: 'sedang' },
  status: { type: DataTypes.ENUM('aktif', 'tercapai', 'ditunda'), allowNull: false, defaultValue: 'aktif' },
  tanggal_target: { type: DataTypes.DATEONLY, allowNull: true },
}, { tableName: 'target_skill' });

module.exports = TargetSkill;
