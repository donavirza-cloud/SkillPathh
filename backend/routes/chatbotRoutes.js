const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const chatbotCtrl = require('../controllers/chatbotController');

router.use(authenticate);

router.get('/history', chatbotCtrl.getChatHistory);
router.post('/message', chatbotCtrl.sendMessage);
router.delete('/history', chatbotCtrl.clearSession);

module.exports = router;
