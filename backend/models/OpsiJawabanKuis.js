const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const OpsiJawabanKuis = sequelize.define('OpsiJawabanKuis', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  soal_kuis_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  label: { type: DataTypes.CHAR(1), allowNull: false },
  teks_opsi: { type: DataTypes.TEXT, allowNull: false },
  is_benar: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'opsi_jawaban_kuis' });

module.exports = OpsiJawabanKuis;
