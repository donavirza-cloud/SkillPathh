const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { uploadAvatarFile } = require('../middleware/uploadMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, authController.updateProfile);
router.put('/password', authenticate, authController.changePassword);
router.post('/avatar', authenticate, uploadAvatarFile.single('avatar'), authController.uploadAvatar);
router.delete('/avatar', authenticate, authController.removeAvatar);

module.exports = router;
