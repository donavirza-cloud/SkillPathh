const express = require('express');
const router = express.Router();
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const adminCtrl = require('../controllers/adminController');

router.use(authenticate, authorizeRoles('admin'));

router.get('/access-check', (req, res) => {
  res.json({
    success: true,
    message: 'Akses admin terverifikasi.',
    role: req.user.role,
  });
});

router.get('/dashboard', adminCtrl.getAdminDashboard);

router.get('/users', adminCtrl.listUsers);
router.post('/users', adminCtrl.createUser);
router.put('/users/:id', adminCtrl.updateUser);
router.delete('/users/:id', adminCtrl.deleteUser);

router.get('/perguruan-tinggi', adminCtrl.listPt);
router.post('/perguruan-tinggi', adminCtrl.createPt);
router.put('/perguruan-tinggi/:id', adminCtrl.updatePt);
router.delete('/perguruan-tinggi/:id', adminCtrl.deletePt);

router.get('/kategori', adminCtrl.listKategori);
router.post('/kategori', adminCtrl.createKategori);
router.put('/kategori/:id', adminCtrl.updateKategori);
router.delete('/kategori/:id', adminCtrl.deleteKategori);

router.get('/skills', adminCtrl.listSkills);
router.post('/skills', adminCtrl.createSkill);
router.put('/skills/:id', adminCtrl.updateSkill);
router.delete('/skills/:id', adminCtrl.deleteSkill);

router.post('/prasyarat', adminCtrl.createPrasyarat);
router.delete('/prasyarat/:id', adminCtrl.deletePrasyarat);

router.get('/materi', adminCtrl.listMateri);
router.post('/materi', adminCtrl.createMateri);
router.put('/materi/:id', adminCtrl.updateMateri);
router.delete('/materi/:id', adminCtrl.deleteMateri);

router.get('/tes', adminCtrl.listTes);
router.post('/tes', adminCtrl.createTes);
router.delete('/tes/:id', adminCtrl.deleteTes);
router.post('/tes/:tesId/soal', adminCtrl.addSoalTes);
router.delete('/soal-tes/:soalId', adminCtrl.deleteSoalTes);

router.get('/kuis', adminCtrl.listKuis);
router.post('/kuis', adminCtrl.createKuis);
router.delete('/kuis/:id', adminCtrl.deleteKuis);
router.post('/kuis/:kuisId/soal', adminCtrl.addSoalKuis);
router.delete('/soal-kuis/:soalId', adminCtrl.deleteSoalKuis);

router.get('/kriteria', adminCtrl.listKriteria);
router.post('/kriteria', adminCtrl.createKriteria);
router.put('/kriteria/:id', adminCtrl.updateKriteria);
router.delete('/kriteria/:id', adminCtrl.deleteKriteria);

router.get('/chatbot', adminCtrl.listChatbotKnowledge);
router.post('/chatbot/faq', adminCtrl.createFaq);
router.delete('/chatbot/faq/:id', adminCtrl.deleteFaq);
router.post('/chatbot/intent', adminCtrl.createIntent);
router.delete('/chatbot/intent/:id', adminCtrl.deleteIntent);

router.get('/portofolio', adminCtrl.listAllPortofolio);
router.post('/portofolio/recalculate-all', adminCtrl.recalculateAllPortfolios);
router.put('/portofolio/:id/skor', adminCtrl.updatePortofolioScore);

module.exports = router;
