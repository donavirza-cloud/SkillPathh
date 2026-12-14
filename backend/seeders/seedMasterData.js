const bcrypt = require('bcrypt');
const {
  User,
  PerguruanTinggi,
  Mahasiswa,
  Mentor,
  KategoriSkill,
  Skill,
  SkillPrasyarat,
  KriteriaPenilaian,
  ChatbotIntent,
  ChatbotFaq,
} = require('../models');

const { PTN_INDONESIA } = require('./seedPerguruanTinggi');

const SALT_ROUNDS = 10;

async function seedMasterData(transaction) {
  // 1. Perguruan Tinggi Negeri (Universitas, Institut, Politeknik di Indonesia)
  const ptMap = {};
  for (const pt of PTN_INDONESIA) {
    const [row] = await PerguruanTinggi.findOrCreate({
      where: { nama_pt: pt.nama_pt },
      defaults: { ...pt, is_active: true },
      transaction,
    });
    if (pt.singkatan) {
      ptMap[pt.singkatan] = row;
    }
  }

  // 2. Demo Users (Admin, Mentor, Mahasiswa)
  const adminPass = await bcrypt.hash(process.env.DEMO_ADMIN_PASSWORD || 'AdminSkillPath2026!', SALT_ROUNDS);
  const mentorPass = await bcrypt.hash(process.env.DEMO_MENTOR_PASSWORD || 'MentorSkillPath2026!', SALT_ROUNDS);
  const mhsPass = await bcrypt.hash(process.env.DEMO_MAHASISWA_PASSWORD || 'MahasiswaSkillPath2026!', SALT_ROUNDS);

  const [adminUser] = await User.findOrCreate({
    where: { email: 'admin@skillpath.id' },
    defaults: {
      nama_lengkap: 'Administrator SkillPath',
      email: 'admin@skillpath.id',
      password_hash: adminPass,
      role: 'admin',
      is_active: true,
    },
    transaction,
  });

  const [mentorUser1] = await User.findOrCreate({
    where: { email: 'mentor.tech@skillpath.id' },
    defaults: {
      nama_lengkap: 'Raka Pratama, M.Kom',
      email: 'mentor.tech@skillpath.id',
      password_hash: mentorPass,
      role: 'mentor',
      is_active: true,
    },
    transaction,
  });

  const [mentorUser2] = await User.findOrCreate({
    where: { email: 'mentor.design@skillpath.id' },
    defaults: {
      nama_lengkap: 'Nadia Kusuma, S.Ds',
      email: 'mentor.design@skillpath.id',
      password_hash: mentorPass,
      role: 'mentor',
      is_active: true,
    },
    transaction,
  });

  const [mentor1] = await Mentor.findOrCreate({
    where: { user_id: mentorUser1.id },
    defaults: {
      user_id: mentorUser1.id,
      perguruan_tinggi_id: ptMap.ITB.id,
      keahlian_utama: 'Full-Stack Web & Cloud Architecture',
      instansi: 'TechBridge Indonesia',
      jabatan: 'Senior Engineering Mentor',
      pengalaman_tahun: 7,
      bio: 'Membimbing mahasiswa dalam rekayasa perangkat lunak, arsitektur REST API, dan basis data.',
      linkedin_url: 'https://linkedin.com/in/rakapratama-demo',
      is_verified: true,
    },
    transaction,
  });

  const [mentor2] = await Mentor.findOrCreate({
    where: { user_id: mentorUser2.id },
    defaults: {
      user_id: mentorUser2.id,
      perguruan_tinggi_id: ptMap.UI.id,
      keahlian_utama: 'UI/UX Design & Digital Branding',
      instansi: 'Kreasi Studio Jakarta',
      jabatan: 'Lead Product Designer',
      pengalaman_tahun: 6,
      bio: 'Berfokus pada riset pengguna, sistem desain, dan komunikasi visual untuk mahasiswa lintas jurusan.',
      linkedin_url: 'https://linkedin.com/in/nadiakusuma-demo',
      is_verified: true,
    },
    transaction,
  });

  const mhsProfiles = [
    {
      email: 'andi.mahasiswa@skillpath.id',
      nama_lengkap: 'Andi Wijaya',
      pt: ptMap.UI.id,
      nim: '2206012345',
      program_studi: 'Sistem Informasi',
      semester: 5,
      minat_karir: 'Full-Stack Web Developer & Product Analyst',
      bio: 'Mahasiswa semester 5 yang sedang menyiapkan portofolio pengembangan web dan analisis data.',
    },
    {
      email: 'sari.dkv@skillpath.id',
      nama_lengkap: 'Sari Wulandari',
      pt: ptMap.UGM.id,
      nim: '23/514210/SP/09123',
      program_studi: 'Desain Komunikasi Visual',
      semester: 4,
      minat_karir: 'UI/UX Designer & Brand Strategist',
      bio: 'Tertarik memadukan desain antarmuka, copywriting, dan strategi komunikasi digital.',
    },
    {
      email: 'budi.bisnis@skillpath.id',
      nama_lengkap: 'Budi Santoso',
      pt: ptMap.UNAIR.id,
      nim: '042111233088',
      program_studi: 'Manajemen Bisnis',
      semester: 6,
      minat_karir: 'Digital Marketing & Project Manager',
      bio: 'Aktif di organisasi kemahasiswaan dan ingin memperkuat kemampuan kepemimpinan serta pemasaran digital.',
    },
  ];

  const mahasiswaList = [];
  for (const mp of mhsProfiles) {
    const [u] = await User.findOrCreate({
      where: { email: mp.email },
      defaults: {
        nama_lengkap: mp.nama_lengkap,
        email: mp.email,
        password_hash: mhsPass,
        role: 'mahasiswa',
        is_active: true,
      },
      transaction,
    });
    const [mhs] = await Mahasiswa.findOrCreate({
      where: { user_id: u.id },
      defaults: {
        user_id: u.id,
        perguruan_tinggi_id: mp.pt,
        nim: mp.nim,
        program_studi: mp.program_studi,
        semester: mp.semester,
        minat_karir: mp.minat_karir,
        bio: mp.bio,
        target_skor_default: 75.00,
      },
      transaction,
    });
    mahasiswaList.push(mhs);
  }

  // 3. Kategori & 30 Skill Awal
  const categoriesSpec = [
    {
      nama_kategori: 'Teknologi Informasi',
      slug: 'teknologi-informasi',
      deskripsi: 'Kompetensi rekayasa perangkat lunak, jaringan, keamanan siber, basis data, dan analisis data teknis.',
      ikon: 'Code2',
      urutan: 1,
      skills: [
        { nama_skill: 'Web Development', slug: 'web-development', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Membangun aplikasi web modern sisi klien dan server menggunakan HTML, CSS, JavaScript, dan API.' },
        { nama_skill: 'Mobile Development', slug: 'mobile-development', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Merancang dan mengembangkan aplikasi mobile Android/iOS yang responsif dan terintegrasi API.' },
        { nama_skill: 'Database', slug: 'database', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Perancangan skema relasional, normalisasi, query SQL optimal, dan manajemen integritas data.' },
        { nama_skill: 'Computer Networking', slug: 'computer-networking', tingkat_dasar: 'dasar', target_skor_sistem: 75, deskripsi: 'Pemahaman protokol TCP/IP, routing, DNS, HTTP, dan arsitektur jaringan komputer.' },
        { nama_skill: 'Cybersecurity', slug: 'cybersecurity', tingkat_dasar: 'lanjut', target_skor_sistem: 75, deskripsi: 'Prinsip keamanan aplikasi, kriptografi dasar, mitigasi OWASP, dan perlindungan sistem.' },
        { nama_skill: 'Data Analysis', slug: 'data-analysis-ti', tingkat_dasar: 'menengah', target_skor_sistem: 78, deskripsi: 'Pengolahan dataset, pembersihan data, visualisasi metrik, dan penarikan insight berbasis query.' },
      ],
    },
    {
      nama_kategori: 'Desain dan Kreativitas',
      slug: 'desain-dan-kreativitas',
      deskripsi: 'Kompetensi perancangan visual, pengalaman pengguna, produksi konten multimedia, dan ilustrasi.',
      ikon: 'Palette',
      urutan: 2,
      skills: [
        { nama_skill: 'Graphic Design', slug: 'graphic-design', tingkat_dasar: 'dasar', target_skor_sistem: 75, deskripsi: 'Prinsip tata letak, tipografi, hierarki visual, dan komposisi warna untuk media digital maupun cetak.' },
        { nama_skill: 'UI/UX Design', slug: 'ui-ux-design', tingkat_dasar: 'menengah', target_skor_sistem: 80, deskripsi: 'Riset pengguna, wireframing, prototyping, dan pengujian kegunaan antarmuka produk digital.' },
        { nama_skill: 'Photography', slug: 'photography', tingkat_dasar: 'dasar', target_skor_sistem: 70, deskripsi: 'Teknik pencahayaan, komposisi, pengaturan eksposur, dan penyuntingan foto profesional.' },
        { nama_skill: 'Video Editing', slug: 'video-editing', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Storytelling visual, pemotongan ritme, color grading, dan sinkronisasi audio video.' },
        { nama_skill: 'Illustration', slug: 'illustration', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Pembuatan aset ilustrasi vektor dan digital untuk kebutuhan editorial, produk, dan kampanye.' },
      ],
    },
    {
      nama_kategori: 'Bisnis dan Kewirausahaan',
      slug: 'bisnis-dan-kewirausahaan',
      deskripsi: 'Kompetensi pemasaran digital, pengelolaan usaha, keuangan, strategi merek, dan inovasi bisnis.',
      ikon: 'Briefcase',
      urutan: 3,
      skills: [
        { nama_skill: 'Digital Marketing', slug: 'digital-marketing', tingkat_dasar: 'dasar', target_skor_sistem: 78, deskripsi: 'Strategi pemasaran kanal digital, SEO, konten media sosial, dan analisis konversi kampanye.' },
        { nama_skill: 'Business Management', slug: 'business-management', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Perencanaan operasional, pengelolaan sumber daya, dan evaluasi kinerja unit bisnis.' },
        { nama_skill: 'Entrepreneurship', slug: 'entrepreneurship', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Validasi ide bisnis, Business Model Canvas, riset pasar, dan eksekusi produk awal.' },
        { nama_skill: 'Financial Management', slug: 'financial-management', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Penyusunan anggaran, analisis arus kas, proyeksi keuangan, dan pengendalian biaya.' },
        { nama_skill: 'Branding', slug: 'branding', tingkat_dasar: 'dasar', target_skor_sistem: 75, deskripsi: 'Membangun identitas merek, positioning, pesan nilai, dan konsistensi pengalaman merek.' },
      ],
    },
    {
      nama_kategori: 'Komunikasi',
      slug: 'komunikasi',
      deskripsi: 'Kompetensi komunikasi lisan, tulisan persuasif, negosiasi profesional, dan presentasi efektif.',
      ikon: 'MessageSquare',
      urutan: 4,
      skills: [
        { nama_skill: 'Public Speaking', slug: 'public-speaking', tingkat_dasar: 'dasar', target_skor_sistem: 75, deskripsi: 'Menyampaikan gagasan di depan audiens dengan percaya diri, artikulasi jelas, dan manajemen panggung.' },
        { nama_skill: 'Communication Skills', slug: 'communication-skills', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Komunikasi interpersonal yang empatik, active listening, dan penyampaian pesan terstruktur.' },
        { nama_skill: 'Negotiation', slug: 'negotiation', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Teknik negosiasi win-win, pemetaan kepentingan pihak terkait, dan kesepakatan profesional.' },
        { nama_skill: 'Copywriting', slug: 'copywriting', tingkat_dasar: 'dasar', target_skor_sistem: 75, deskripsi: 'Penulisan naskah persuasif untuk kampanye produk, landing page, dan komunikasi digital.' },
        { nama_skill: 'Presentation Skills', slug: 'presentation-skills', tingkat_dasar: 'dasar', target_skor_sistem: 78, deskripsi: 'Merancang slide visual yang ringkas dan teknik storytelling saat memaparkan laporan atau pitch.' },
      ],
    },
    {
      nama_kategori: 'Penelitian dan Analisis',
      slug: 'penelitian-dan-analisis',
      deskripsi: 'Kompetensi berpikir kritis, metodologi riset ilmiah, pemecahan masalah kompleks, dan analisis data.',
      ikon: 'SearchCheck',
      urutan: 5,
      skills: [
        { nama_skill: 'Data Analysis', slug: 'data-analysis-riset', tingkat_dasar: 'menengah', target_skor_sistem: 78, deskripsi: 'Analisis statistik deskriptif dan inferensial untuk mendukung temuan riset akademik maupun terapan.' },
        { nama_skill: 'Research Methodology', slug: 'research-methodology', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Perumusan masalah, desain penelitian kuantitatif/kualitatif, instrumen survei, dan validasi data.' },
        { nama_skill: 'Critical Thinking', slug: 'critical-thinking', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Evaluasi argumen secara objektif, deteksi bias logika, dan pengambilan keputusan berbasis bukti.' },
        { nama_skill: 'Problem Solving', slug: 'problem-solving', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Identifikasi akar masalah, perumusan alternatif solusi, dan evaluasi efektivitas penyelesaian.' },
      ],
    },
    {
      nama_kategori: 'Organisasi dan Kepemimpinan',
      slug: 'organisasi-dan-kepemimpinan',
      deskripsi: 'Kompetensi kolaborasi tim, manajemen waktu, pengelolaan acara, kepemimpinan, dan manajemen proyek.',
      ikon: 'Users',
      urutan: 6,
      skills: [
        { nama_skill: 'Leadership', slug: 'leadership', tingkat_dasar: 'menengah', target_skor_sistem: 78, deskripsi: 'Mengarahkan tim, mengambil keputusan strategis, mendelegasikan tugas, dan memotivasi anggota.' },
        { nama_skill: 'Teamwork', slug: 'teamwork', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Kolaborasi lintas peran, resolusi konflik konstruktif, dan akuntabilitas bersama.' },
        { nama_skill: 'Event Management', slug: 'event-management', tingkat_dasar: 'menengah', target_skor_sistem: 75, deskripsi: 'Perencanaan konsep acara, penyusunan rundown, koordinasi panitia, dan mitigasi risiko acara.' },
        { nama_skill: 'Project Management', slug: 'project-management', tingkat_dasar: 'menengah', target_skor_sistem: 80, deskripsi: 'Pengelolaan ruang lingkup, linimasa, milestone, pembagian beban kerja, dan pemantauan progres.' },
        { nama_skill: 'Time Management', slug: 'time-management', tingkat_dasar: 'dasar', target_skor_sistem: 80, deskripsi: 'Penentuan prioritas tugas, teknik time-blocking, dan konsistensi memenuhi tenggat waktu.' },
      ],
    },
  ];

  const kategoriMap = {};
  const skillMap = {};

  for (const cat of categoriesSpec) {
    const [katRow] = await KategoriSkill.findOrCreate({
      where: { slug: cat.slug },
      defaults: {
        nama_kategori: cat.nama_kategori,
        slug: cat.slug,
        deskripsi: cat.deskripsi,
        ikon: cat.ikon,
        urutan: cat.urutan,
        is_active: true,
      },
      transaction,
    });
    kategoriMap[cat.slug] = katRow;

    for (const sk of cat.skills) {
      const [skillRow] = await Skill.findOrCreate({
        where: { slug: sk.slug },
        defaults: {
          kategori_id: katRow.id,
          nama_skill: sk.nama_skill,
          slug: sk.slug,
          deskripsi: sk.deskripsi,
          tingkat_dasar: sk.tingkat_dasar,
          target_skor_sistem: sk.target_skor_sistem,
          is_active: true,
        },
        transaction,
      });
      skillMap[sk.slug] = skillRow;
    }
  }

  // 4. Skill Prasyarat
  const prasyaratSpecs = [
    { skill: 'mobile-development', req: 'web-development', min: 60, wajib: true },
    { skill: 'cybersecurity', req: 'computer-networking', min: 65, wajib: true },
    { skill: 'ui-ux-design', req: 'graphic-design', min: 60, wajib: false },
    { skill: 'project-management', req: 'time-management', min: 65, wajib: true },
    { skill: 'project-management', req: 'teamwork', min: 60, wajib: true },
    { skill: 'data-analysis-riset', req: 'critical-thinking', min: 65, wajib: true },
    { skill: 'negotiation', req: 'communication-skills', min: 65, wajib: true },
  ];

  for (const p of prasyaratSpecs) {
    await SkillPrasyarat.findOrCreate({
      where: {
        skill_id: skillMap[p.skill].id,
        prasyarat_skill_id: skillMap[p.req].id,
      },
      defaults: {
        skill_id: skillMap[p.skill].id,
        prasyarat_skill_id: skillMap[p.req].id,
        skor_minimum: p.min,
        wajib: p.wajib,
      },
      transaction,
    });
  }

  // 5. Kriteria Penilaian Portofolio (total bobot 100%)
  const kriteriaList = [
    { nama_kriteria: 'Relevansi dengan Skill', deskripsi: 'Kesesuaian karya dengan kompetensi dan target skill yang dipilih.', bobot_persen: 25.00, skor_maksimal: 100.00 },
    { nama_kriteria: 'Kualitas Teknis & Eksekusi', deskripsi: 'Ketepatan implementasi, kerapian struktur, dan fungsi hasil karya.', bobot_persen: 30.00, skor_maksimal: 100.00 },
    { nama_kriteria: 'Kreativitas & Pemecahan Masalah', deskripsi: 'Orisinalitas pendekatan serta kejelasan solusi yang ditawarkan karya.', bobot_persen: 25.00, skor_maksimal: 100.00 },
    { nama_kriteria: 'Dokumentasi & Presentasi Karya', deskripsi: 'Kejelasan deskripsi, kelengkapan lampiran, atau kerapian repositori/tautan.', bobot_persen: 20.00, skor_maksimal: 100.00 },
  ];
  const kriteriaMap = {};
  for (const kr of kriteriaList) {
    const [row] = await KriteriaPenilaian.findOrCreate({
      where: { nama_kriteria: kr.nama_kriteria },
      defaults: kr,
      transaction,
    });
    kriteriaMap[kr.nama_kriteria] = row;
  }

  // 6. Chatbot Intent & FAQ
  const intents = [
    {
      nama_intent: 'cek_skill_gap',
      deskripsi: 'Mengetahui skill yang masih memiliki kesenjangan dan perlu ditingkatkan.',
      kata_kunci: JSON.stringify(['perlu ditingkatkan', 'gap', 'lemah', 'kurang', 'tingkatkan', 'belum tercapai']),
      contoh_pertanyaan: 'Skill apa yang masih perlu saya tingkatkan?',
      handler_key: 'SKILL_GAP',
      prioritas: 1,
    },
    {
      nama_intent: 'cek_hasil_tes',
      deskripsi: 'Melihat hasil tes kemampuan terakhir mahasiswa.',
      kata_kunci: JSON.stringify(['hasil tes', 'nilai tes', 'skor tes', 'tes terakhir', 'ujian']),
      contoh_pertanyaan: 'Berapa hasil tes terakhir saya?',
      handler_key: 'LAST_TEST',
      prioritas: 2,
    },
    {
      nama_intent: 'rekomendasi_materi',
      deskripsi: 'Mendapatkan saran materi pembelajaran yang paling relevan.',
      kata_kunci: JSON.stringify(['materi', 'pelajari', 'belajar apa', 'saran materi', 'rekomendasi belajar']),
      contoh_pertanyaan: 'Materi apa yang sebaiknya saya pelajari?',
      handler_key: 'RECOMMENDED_MATERIALS',
      prioritas: 3,
    },
    {
      nama_intent: 'perkembangan_kompetensi',
      deskripsi: 'Meringkas perkembangan skor kompetensi dan riwayat progres mahasiswa.',
      kata_kunci: JSON.stringify(['perkembangan', 'progres', 'progress', 'kemampuan saya', 'skor akhir', 'peningkatan']),
      contoh_pertanyaan: 'Bagaimana perkembangan kemampuan saya?',
      handler_key: 'SKILL_PROGRESS',
      prioritas: 4,
    },
    {
      nama_intent: 'status_portofolio',
      deskripsi: 'Mengecek status penilaian portofolio dan komentar mentor.',
      kata_kunci: JSON.stringify(['portofolio', 'portfolio', 'karya', 'dinilai', 'nilai mentor', 'komentar mentor']),
      contoh_pertanyaan: 'Apakah portofolio saya sudah dinilai?',
      handler_key: 'PORTFOLIO_STATUS',
      prioritas: 5,
    },
    {
      nama_intent: 'rekomendasi_jalur',
      deskripsi: 'Menampilkan ringkasan jalur belajar adaptif aktif milik mahasiswa.',
      kata_kunci: JSON.stringify(['jalur belajar', 'learning path', 'roadmap', 'urutan belajar', 'rekomendasi jalur']),
      contoh_pertanyaan: 'Apa rekomendasi jalur belajar saya?',
      handler_key: 'LEARNING_PATH',
      prioritas: 6,
    },
    {
      nama_intent: 'faq_pengetahuan',
      deskripsi: 'Menjawab pertanyaan umum dari basis pengetahuan FAQ SkillPath.',
      kata_kunci: JSON.stringify(['perbedaan', 'apa itu', 'cara', 'bobot', 'dasar dan lanjutan', 'bantuan']),
      contoh_pertanyaan: 'Apa perbedaan skill dasar dan lanjutan?',
      handler_key: 'FAQ_MATCH',
      prioritas: 10,
    },
  ];

  const intentMap = {};
  for (const it of intents) {
    const [row] = await ChatbotIntent.findOrCreate({
      where: { nama_intent: it.nama_intent },
      defaults: it,
      transaction,
    });
    intentMap[it.nama_intent] = row;
  }

  const faqs = [
    {
      intent_id: intentMap.faq_pengetahuan.id,
      pertanyaan: 'Apa perbedaan skill dasar dan lanjutan?',
      jawaban: 'Skill tingkat dasar berfokus pada pemahaman konsep fondasi dan praktik awal (cocok untuk pemula), tingkat menengah melatih penerapan pada kasus nyata, sedangkan tingkat lanjutan menuntut penguasaan arsitektur, optimasi, serta pemecahan masalah kompleks dan sering kali mensyaratkan kompetensi prasyarat.',
      kata_kunci: 'perbedaan skill dasar lanjutan menengah tingkat',
      kategori: 'kompetensi',
    },
    {
      intent_id: intentMap.faq_pengetahuan.id,
      pertanyaan: 'Bagaimana cara kerja perhitungan skor kompetensi SkillPath?',
      jawaban: 'SkillPath menghitung skor kompetensi gabungan dengan bobot awal Tes Kemampuan 40%, Kuis 30%, dan Portofolio 30%. Jika salah satu komponen belum tersedia, bobot komponen yang ada dinormalisasi menjadi 100% agar mahasiswa tidak otomatis mendapat nilai nol.',
      kata_kunci: 'bobot skor akhir perhitungan tes kuis portofolio',
      kategori: 'penilaian',
    },
    {
      intent_id: intentMap.faq_pengetahuan.id,
      pertanyaan: 'Apakah penilaian mentor wajib untuk memakai SkillPath?',
      jawaban: 'Tidak wajib. Penilaian mentor bersifat opsional untuk memberikan umpan balik ahli pada portofolio. Sistem tetap menilai otomatis dan menyusun jalur belajar adaptif berdasarkan hasil tes, kuis, dan portofolio Anda.',
      kata_kunci: 'mentor opsional wajib penilaian portofolio',
      kategori: 'portofolio',
    },
  ];

  for (const fq of faqs) {
    await ChatbotFaq.findOrCreate({
      where: { pertanyaan: fq.pertanyaan },
      defaults: fq,
      transaction,
    });
  }

  return {
    adminUser,
    mentor1,
    mentor2,
    mahasiswaList,
    kategoriMap,
    skillMap,
    kriteriaMap,
    intentMap,
  };
}

module.exports = { seedMasterData };
