const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const JawabanKuis = sequelize.define('JawabanKuis', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  percobaan_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  soal_kuis_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  opsi_dipilih_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  is_benar: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'jawaban_kuis' });

module.exports = JawabanKuis;
