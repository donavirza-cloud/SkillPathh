const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ChatbotIntent = sequelize.define('ChatbotIntent', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nama_intent: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  kata_kunci: { type: DataTypes.TEXT, allowNull: false },
  contoh_pertanyaan: { type: DataTypes.TEXT, allowNull: true },
  handler_key: { type: DataTypes.STRING(100), allowNull: false },
  prioritas: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10 },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'chatbot_intent' });

module.exports = ChatbotIntent;
