const express = require('express');
const router = express.Router();
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const mentorCtrl = require('../controllers/mentorController');

router.use(authenticate, authorizeRoles('mentor'));

router.get('/access-check', (req, res) => {
  res.json({
    success: true,
    message: 'Akses mentor terverifikasi.',
    role: req.user.role,
    mentorId: req.mentorId,
  });
});

router.get('/dashboard', mentorCtrl.getMentorDashboard);
router.get('/portofolio', mentorCtrl.listPortofolioAntrean);
router.post('/portofolio/:id/nilai', mentorCtrl.submitPenilaian);
router.get('/riwayat', mentorCtrl.getRiwayatPenilaian);

module.exports = router;
