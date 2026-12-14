const { sequelize, Sequelize } = require('../config/database');

const User = require('./User');
const PerguruanTinggi = require('./PerguruanTinggi');
const Mahasiswa = require('./Mahasiswa');
const Mentor = require('./Mentor');
const KategoriSkill = require('./KategoriSkill');
const Skill = require('./Skill');
const SkillPrasyarat = require('./SkillPrasyarat');
const TargetSkill = require('./TargetSkill');
const TesKemampuan = require('./TesKemampuan');
const SoalTes = require('./SoalTes');
const OpsiJawabanTes = require('./OpsiJawabanTes');
const HasilTes = require('./HasilTes');
const DetailHasilTes = require('./DetailHasilTes');
const Materi = require('./Materi');
const MateriSkill = require('./MateriSkill');
const Kuis = require('./Kuis');
const SoalKuis = require('./SoalKuis');
const OpsiJawabanKuis = require('./OpsiJawabanKuis');
const PercobaanKuis = require('./PercobaanKuis');
const JawabanKuis = require('./JawabanKuis');
const Portofolio = require('./Portofolio');
const FilePortofolio = require('./FilePortofolio');
const KriteriaPenilaian = require('./KriteriaPenilaian');
const PenilaianPortofolio = require('./PenilaianPortofolio');
const DetailPenilaian = require('./DetailPenilaian');
const HasilKompetensi = require('./HasilKompetensi');
const JalurBelajar = require('./JalurBelajar');
const DetailJalurBelajar = require('./DetailJalurBelajar');
const RiwayatProgress = require('./RiwayatProgress');
const ChatbotIntent = require('./ChatbotIntent');
const ChatbotFaq = require('./ChatbotFaq');
const RiwayatChat = require('./RiwayatChat');

// 1-to-1 User <-> Mahasiswa & Mentor
User.hasOne(Mahasiswa, { foreignKey: 'user_id', as: 'mahasiswa' });
Mahasiswa.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Mentor, { foreignKey: 'user_id', as: 'mentor' });
Mentor.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Perguruan Tinggi -> Mahasiswa & Mentor
PerguruanTinggi.hasMany(Mahasiswa, { foreignKey: 'perguruan_tinggi_id', as: 'mahasiswaList' });
Mahasiswa.belongsTo(PerguruanTinggi, { foreignKey: 'perguruan_tinggi_id', as: 'perguruanTinggi' });

PerguruanTinggi.hasMany(Mentor, { foreignKey: 'perguruan_tinggi_id', as: 'mentorList' });
Mentor.belongsTo(PerguruanTinggi, { foreignKey: 'perguruan_tinggi_id', as: 'perguruanTinggi' });

// KategoriSkill -> Skill
KategoriSkill.hasMany(Skill, { foreignKey: 'kategori_id', as: 'skills' });
Skill.belongsTo(KategoriSkill, { foreignKey: 'kategori_id', as: 'kategori' });

// Skill <-> SkillPrasyarat (Many-to-Many self-reference)
Skill.hasMany(SkillPrasyarat, { foreignKey: 'skill_id', as: 'prasyaratItems' });
SkillPrasyarat.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });
SkillPrasyarat.belongsTo(Skill, { foreignKey: 'prasyarat_skill_id', as: 'prasyaratSkill' });
Skill.belongsToMany(Skill, {
  through: SkillPrasyarat,
  foreignKey: 'skill_id',
  otherKey: 'prasyarat_skill_id',
  as: 'prasyaratSkills',
});

// Mahasiswa <-> TargetSkill <-> Skill
Mahasiswa.hasMany(TargetSkill, { foreignKey: 'mahasiswa_id', as: 'targetSkills' });
TargetSkill.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });
Skill.hasMany(TargetSkill, { foreignKey: 'skill_id', as: 'targetMahasiswa' });
TargetSkill.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

// Tes Kemampuan
Skill.hasMany(TesKemampuan, { foreignKey: 'skill_id', as: 'tesKemampuan' });
TesKemampuan.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });
KategoriSkill.hasMany(TesKemampuan, { foreignKey: 'kategori_id', as: 'tesKemampuan' });
TesKemampuan.belongsTo(KategoriSkill, { foreignKey: 'kategori_id', as: 'kategori' });
TesKemampuan.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

TesKemampuan.hasMany(SoalTes, { foreignKey: 'tes_id', as: 'soalList' });
SoalTes.belongsTo(TesKemampuan, { foreignKey: 'tes_id', as: 'tes' });
SoalTes.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

SoalTes.hasMany(OpsiJawabanTes, { foreignKey: 'soal_id', as: 'opsiList' });
OpsiJawabanTes.belongsTo(SoalTes, { foreignKey: 'soal_id', as: 'soal' });

Mahasiswa.hasMany(HasilTes, { foreignKey: 'mahasiswa_id', as: 'hasilTesList' });
HasilTes.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });
TesKemampuan.hasMany(HasilTes, { foreignKey: 'tes_id', as: 'hasilTesList' });
HasilTes.belongsTo(TesKemampuan, { foreignKey: 'tes_id', as: 'tes' });

HasilTes.hasMany(DetailHasilTes, { foreignKey: 'hasil_tes_id', as: 'detailList' });
DetailHasilTes.belongsTo(HasilTes, { foreignKey: 'hasil_tes_id', as: 'hasilTes' });
DetailHasilTes.belongsTo(SoalTes, { foreignKey: 'soal_id', as: 'soal' });
DetailHasilTes.belongsTo(OpsiJawabanTes, { foreignKey: 'opsi_dipilih_id', as: 'opsiDipilih' });

// Materi & MateriSkill
KategoriSkill.hasMany(Materi, { foreignKey: 'kategori_id', as: 'materiList' });
Materi.belongsTo(KategoriSkill, { foreignKey: 'kategori_id', as: 'kategori' });
Materi.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

Materi.belongsToMany(Skill, {
  through: MateriSkill,
  foreignKey: 'materi_id',
  otherKey: 'skill_id',
  as: 'skills',
});
Skill.belongsToMany(Materi, {
  through: MateriSkill,
  foreignKey: 'skill_id',
  otherKey: 'materi_id',
  as: 'materiList',
});
Materi.hasMany(MateriSkill, { foreignKey: 'materi_id', as: 'materiSkillItems' });
MateriSkill.belongsTo(Materi, { foreignKey: 'materi_id', as: 'materi' });
MateriSkill.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

// Kuis
Materi.hasMany(Kuis, { foreignKey: 'materi_id', as: 'kuisList' });
Kuis.belongsTo(Materi, { foreignKey: 'materi_id', as: 'materi' });
Skill.hasMany(Kuis, { foreignKey: 'skill_id', as: 'kuisList' });
Kuis.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });
Kuis.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

Kuis.hasMany(SoalKuis, { foreignKey: 'kuis_id', as: 'soalList' });
SoalKuis.belongsTo(Kuis, { foreignKey: 'kuis_id', as: 'kuis' });

SoalKuis.hasMany(OpsiJawabanKuis, { foreignKey: 'soal_kuis_id', as: 'opsiList' });
OpsiJawabanKuis.belongsTo(SoalKuis, { foreignKey: 'soal_kuis_id', as: 'soalKuis' });

Mahasiswa.hasMany(PercobaanKuis, { foreignKey: 'mahasiswa_id', as: 'percobaanKuisList' });
PercobaanKuis.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });
Kuis.hasMany(PercobaanKuis, { foreignKey: 'kuis_id', as: 'percobaanList' });
PercobaanKuis.belongsTo(Kuis, { foreignKey: 'kuis_id', as: 'kuis' });

PercobaanKuis.hasMany(JawabanKuis, { foreignKey: 'percobaan_id', as: 'jawabanList' });
JawabanKuis.belongsTo(PercobaanKuis, { foreignKey: 'percobaan_id', as: 'percobaan' });
JawabanKuis.belongsTo(SoalKuis, { foreignKey: 'soal_kuis_id', as: 'soalKuis' });
JawabanKuis.belongsTo(OpsiJawabanKuis, { foreignKey: 'opsi_dipilih_id', as: 'opsiDipilih' });

// Portofolio & Penilaian Mentor
Mahasiswa.hasMany(Portofolio, { foreignKey: 'mahasiswa_id', as: 'portofolioList' });
Portofolio.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });
Skill.hasMany(Portofolio, { foreignKey: 'skill_id', as: 'portofolioList' });
Portofolio.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

Portofolio.hasMany(FilePortofolio, { foreignKey: 'portofolio_id', as: 'files' });
FilePortofolio.belongsTo(Portofolio, { foreignKey: 'portofolio_id', as: 'portofolio' });

Portofolio.hasMany(PenilaianPortofolio, { foreignKey: 'portofolio_id', as: 'penilaianList' });
PenilaianPortofolio.belongsTo(Portofolio, { foreignKey: 'portofolio_id', as: 'portofolio' });
Mentor.hasMany(PenilaianPortofolio, { foreignKey: 'mentor_id', as: 'penilaianList' });
PenilaianPortofolio.belongsTo(Mentor, { foreignKey: 'mentor_id', as: 'mentor' });

PenilaianPortofolio.hasMany(DetailPenilaian, { foreignKey: 'penilaian_id', as: 'detailList' });
DetailPenilaian.belongsTo(PenilaianPortofolio, { foreignKey: 'penilaian_id', as: 'penilaian' });
KriteriaPenilaian.hasMany(DetailPenilaian, { foreignKey: 'kriteria_id', as: 'detailPenilaian' });
DetailPenilaian.belongsTo(KriteriaPenilaian, { foreignKey: 'kriteria_id', as: 'kriteria' });

// Kompetensi, Jalur Belajar, Riwayat Progress
Mahasiswa.hasMany(HasilKompetensi, { foreignKey: 'mahasiswa_id', as: 'hasilKompetensiList' });
HasilKompetensi.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });
Skill.hasMany(HasilKompetensi, { foreignKey: 'skill_id', as: 'hasilKompetensiList' });
HasilKompetensi.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

Mahasiswa.hasMany(JalurBelajar, { foreignKey: 'mahasiswa_id', as: 'jalurBelajarList' });
JalurBelajar.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });

JalurBelajar.hasMany(DetailJalurBelajar, { foreignKey: 'jalur_id', as: 'detailList' });
DetailJalurBelajar.belongsTo(JalurBelajar, { foreignKey: 'jalur_id', as: 'jalur' });
DetailJalurBelajar.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });
DetailJalurBelajar.belongsTo(Materi, { foreignKey: 'materi_id', as: 'materi' });

Mahasiswa.hasMany(RiwayatProgress, { foreignKey: 'mahasiswa_id', as: 'riwayatProgressList' });
RiwayatProgress.belongsTo(Mahasiswa, { foreignKey: 'mahasiswa_id', as: 'mahasiswa' });
RiwayatProgress.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

// Chatbot
ChatbotIntent.hasMany(ChatbotFaq, { foreignKey: 'intent_id', as: 'faqs' });
ChatbotFaq.belongsTo(ChatbotIntent, { foreignKey: 'intent_id', as: 'intent' });

User.hasMany(RiwayatChat, { foreignKey: 'user_id', as: 'riwayatChat' });
RiwayatChat.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
ChatbotIntent.hasMany(RiwayatChat, { foreignKey: 'intent_id', as: 'riwayatChat' });
RiwayatChat.belongsTo(ChatbotIntent, { foreignKey: 'intent_id', as: 'intent' });

module.exports = {
  sequelize,
  Sequelize,
  User,
  PerguruanTinggi,
  Mahasiswa,
  Mentor,
  KategoriSkill,
  Skill,
  SkillPrasyarat,
  TargetSkill,
  TesKemampuan,
  SoalTes,
  OpsiJawabanTes,
  HasilTes,
  DetailHasilTes,
  Materi,
  MateriSkill,
  Kuis,
  SoalKuis,
  OpsiJawabanKuis,
  PercobaanKuis,
  JawabanKuis,
  Portofolio,
  FilePortofolio,
  KriteriaPenilaian,
  PenilaianPortofolio,
  DetailPenilaian,
  HasilKompetensi,
  JalurBelajar,
  DetailJalurBelajar,
  RiwayatProgress,
  ChatbotIntent,
  ChatbotFaq,
  RiwayatChat,
};
