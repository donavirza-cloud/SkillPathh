const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RiwayatChat = sequelize.define('RiwayatChat', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  intent_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  session_id: { type: DataTypes.STRING(100), allowNull: false },
  pengirim: { type: DataTypes.ENUM('user', 'bot'), allowNull: false },
  pesan: { type: DataTypes.TEXT, allowNull: false },
  metadata_json: { type: DataTypes.TEXT, allowNull: true },
  dikirim_pada: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: 'riwayat_chat' });

module.exports = RiwayatChat;
