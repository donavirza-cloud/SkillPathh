const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DetailHasilTes = sequelize.define('DetailHasilTes', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  hasil_tes_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  soal_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  opsi_dipilih_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  is_benar: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  poin_diperoleh: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 },
}, { tableName: 'detail_hasil_tes' });

module.exports = DetailHasilTes;
