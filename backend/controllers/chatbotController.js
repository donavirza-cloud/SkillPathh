const { RiwayatChat, ChatbotFaq } = require('../models');
const { AppError } = require('../middleware/errorHandler');
const { generateSkillBotReply } = require('../services/skillbotService');

async function getChatHistory(req, res, next) {
  try {
    const { session_id } = req.query;
    const where = { user_id: req.user.id };
    if (session_id) {
      where.session_id = String(session_id);
    }

    const messages = await RiwayatChat.findAll({
      where,
      order: [['dikirim_pada', 'ASC'], ['id', 'ASC']],
      limit: 100,
    });

    const faqs = await ChatbotFaq.findAll({
      where: { is_active: true },
      attributes: ['id', 'pertanyaan', 'kategori'],
      limit: 6,
    });

    res.json({
      success: true,
      data: {
        messages,
        suggested_prompts: faqs.map((f) => f.pertanyaan),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function sendMessage(req, res, next) {
  try {
    const { pesan, session_id } = req.body;
    if (!pesan || !String(pesan).trim()) {
      throw new AppError('Pesan tidak boleh kosong.', 400);
    }

    const sessionId = session_id ? String(session_id) : `session_${req.user.id}_default`;
    const cleanMsg = String(pesan).trim();

    const botResult = await generateSkillBotReply({
      user: req.user,
      mahasiswaId: req.mahasiswaId,
      message: cleanMsg,
    });

    const userMsg = await RiwayatChat.create({
      user_id: req.user.id,
      intent_id: botResult.intentId,
      session_id: sessionId,
      pengirim: 'user',
      pesan: cleanMsg,
      dikirim_pada: new Date(),
    });

    const botMsg = await RiwayatChat.create({
      user_id: req.user.id,
      intent_id: botResult.intentId,
      session_id: sessionId,
      pengirim: 'bot',
      pesan: botResult.reply,
      metadata_json: JSON.stringify({ intent: botResult.intentName }),
      dikirim_pada: new Date(),
    });

    res.status(201).json({
      success: true,
      data: {
        user_message: userMsg,
        bot_message: botMsg,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function clearSession(req, res, next) {
  try {
    const { session_id } = req.query;
    const where = { user_id: req.user.id };
    if (session_id) where.session_id = String(session_id);

    await RiwayatChat.destroy({ where });
    res.json({ success: true, message: 'Riwayat percakapan berhasil dibersihkan.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getChatHistory, sendMessage, clearSession };
