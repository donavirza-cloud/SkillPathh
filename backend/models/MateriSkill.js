const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MateriSkill = sequelize.define('MateriSkill', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  materi_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  skill_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  relevansi_bobot: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 1.00 },
}, { tableName: 'materi_skill' });

module.exports = MateriSkill;
