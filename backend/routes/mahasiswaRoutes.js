const express = require('express');
const router = express.Router();
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadPortfolioFiles } = require('../middleware/uploadMiddleware');
const mc = require('../controllers/mahasiswaController');

router.use(authenticate, authorizeRoles('mahasiswa'));

router.get('/access-check', (req, res) => {
  res.json({
    success: true,
    message: 'Akses mahasiswa terverifikasi.',
    role: req.user.role,
    mahasiswaId: req.mahasiswaId,
  });
});

router.get('/dashboard-summary', mc.getDashboardSummary);
router.get('/skills', mc.exploreSkills);

router.get('/targets', mc.getTargets);
router.post('/targets', mc.addTarget);
router.put('/targets/:id', mc.updateTarget);
router.delete('/targets/:id', mc.deleteTarget);

router.get('/tes', mc.listTes);
router.get('/tes/:id', mc.getTesDetail);
router.post('/tes/:id/submit', mc.submitTes);

router.get('/materi', mc.listMateri);
router.get('/materi/:id', mc.getMateriDetail);

router.get('/kuis', mc.listKuis);
router.get('/kuis/:id', mc.getKuisDetail);
router.post('/kuis/:id/submit', mc.submitKuis);

router.get('/portofolio', mc.listPortofolio);
router.post('/portofolio', uploadPortfolioFiles.array('files', 3), mc.createPortofolio);
router.delete('/portofolio/:id', mc.deletePortofolio);

router.get('/jalur-belajar', mc.getJalurBelajar);
router.patch('/jalur-belajar/detail/:detailId/status', mc.updateJalurDetailStatus);
router.post('/jalur-belajar/regenerate', mc.triggerRegenerateJalur);

router.get('/perkembangan', mc.getPerkembanganSkill);

module.exports = router;
