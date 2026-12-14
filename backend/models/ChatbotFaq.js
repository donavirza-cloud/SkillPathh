const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ChatbotFaq = sequelize.define('ChatbotFaq', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  intent_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  pertanyaan: { type: DataTypes.STRING(255), allowNull: false },
  jawaban: { type: DataTypes.TEXT, allowNull: false },
  kata_kunci: { type: DataTypes.TEXT, allowNull: true },
  kategori: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'umum' },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'chatbot_faq' });

module.exports = ChatbotFaq;
