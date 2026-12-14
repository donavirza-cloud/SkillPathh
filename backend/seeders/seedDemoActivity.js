const {
  TargetSkill,
  Materi,
  MateriSkill,
  TesKemampuan,
  SoalTes,
  OpsiJawabanTes,
  HasilTes,
  DetailHasilTes,
  Kuis,
  SoalKuis,
  OpsiJawabanKuis,
  PercobaanKuis,
  JawabanKuis,
  Portofolio,
  PenilaianPortofolio,
  DetailPenilaian,
  HasilKompetensi,
  JalurBelajar,
  DetailJalurBelajar,
  RiwayatProgress,
} = require('../models');

async function seedDemoActivity(master, transaction) {
  const { adminUser, mentor1, mahasiswaList, kategoriMap, skillMap, kriteriaMap } = master;
  const andi = mahasiswaList[0];

  // 1. Materi Pembelajaran across categories & levels
  const materiSpecs = [
    {
      kategoriSlug: 'teknologi-informasi',
      skillSlugs: ['web-development'],
      judul: 'Fondasi HTML5, CSS Modern, dan JavaScript ES6+',
      slug: 'fondasi-html5-css-js',
      deskripsi: 'Panduan terstruktur memahami struktur web semantik, layout responsif, dan manipulasi DOM.',
      konten: 'Materi ini membahas struktur semantik HTML5, CSS Flexbox/Grid untuk desain responsif, serta dasar JavaScript modern (variabel let/const, arrow function, fetch API) sebagai pijakan membangun aplikasi web.',
      tipe_materi: 'artikel',
      tingkat_kesulitan: 'dasar',
      url_sumber: 'https://developer.mozilla.org/id/docs/Learn',
      estimasi_menit: 25,
      urutan: 1,
    },
    {
      kategoriSlug: 'teknologi-informasi',
      skillSlugs: ['web-development', 'database'],
      judul: 'Membangun REST API Modular dengan Node.js dan Express',
      slug: 'rest-api-nodejs-express',
      deskripsi: 'Implementasi arsitektur MVC, routing, validasi input, dan integrasi MySQL menggunakan Sequelize.',
      konten: 'Pelajari cara merancang endpoint RESTful yang bersih, memisahkan controller-service-model, menangani error secara terpusat, serta mengamankan API dengan JWT.',
      tipe_materi: 'artikel',
      tingkat_kesulitan: 'menengah',
      url_sumber: 'https://expressjs.com/en/guide/routing.html',
      estimasi_menit: 35,
      urutan: 2,
    },
    {
      kategoriSlug: 'teknologi-informasi',
      skillSlugs: ['database'],
      judul: 'Desain Relasi Database MySQL & Optimasi Indeks',
      slug: 'desain-relasi-database-mysql',
      deskripsi: 'Normalisasi tabel 1NF–3NF, penggunaan foreign key InnoDB, dan strategi indexing.',
      konten: 'Materi ini mengulas cara mencegah anomali data melalui normalisasi, menentukan relasi one-to-many dan many-to-many, serta membaca query execution plan.',
      tipe_materi: 'dokumen',
      tingkat_kesulitan: 'dasar',
      url_sumber: 'https://dev.mysql.com/doc/',
      estimasi_menit: 30,
      urutan: 3,
    },
    {
      kategoriSlug: 'desain-dan-kreativitas',
      skillSlugs: ['ui-ux-design', 'graphic-design'],
      judul: 'Prinsip Dasar UI/UX dan Wireframing untuk Pemula',
      slug: 'prinsip-dasar-ui-ux-wireframing',
      deskripsi: 'Memahami user flow, hierarki visual, dan prototyping cepat sebelum tahap implementasi.',
      konten: 'Bahas perbedaan UI dan UX, aturan kontras aksesibilitas, grid 8pt, serta cara menguji wireframe kepada pengguna sasaran.',
      tipe_materi: 'video',
      tingkat_kesulitan: 'dasar',
      url_sumber: 'https://www.figma.com/resource-library/design-basics/',
      estimasi_menit: 20,
      urutan: 4,
    },
    {
      kategoriSlug: 'komunikasi',
      skillSlugs: ['public-speaking', 'presentation-skills'],
      judul: 'Teknik Presentasi Persuasif dan Public Speaking di Kampus',
      slug: 'teknik-presentasi-public-speaking',
      deskripsi: 'Strategi menyusun struktur pembuka, isi, penutup, dan mengelola rasa gugup saat presentasi.',
      konten: 'Pelajari teknik storytelling 3 babak, penggunaan bahasa tubuh, intonasi suara, dan desain slide minimalis yang mudah dipahami audiens.',
      tipe_materi: 'artikel',
      tingkat_kesulitan: 'dasar',
      url_sumber: 'https://hbr.org/topic/subject/presentations',
      estimasi_menit: 20,
      urutan: 5,
    },
    {
      kategoriSlug: 'bisnis-dan-kewirausahaan',
      skillSlugs: ['digital-marketing', 'branding'],
      judul: 'Strategi Digital Marketing dan Funnel Akuisisi Mahasiswa',
      slug: 'strategi-digital-marketing-funnel',
      deskripsi: 'Memahami awareness, consideration, conversion, serta pengukuran metrik kampanye digital.',
      konten: 'Panduan menyusun persona target pasar, memilih kanal konten yang relevan, dan mengevaluasi CTR serta rasio konversi secara terukur.',
      tipe_materi: 'tautan',
      tingkat_kesulitan: 'menengah',
      url_sumber: 'https://learndigital.withgoogle.com/digitalgarage',
      estimasi_menit: 25,
      urutan: 6,
    },
    {
      kategoriSlug: 'penelitian-dan-analisis',
      skillSlugs: ['critical-thinking', 'problem-solving', 'data-analysis-riset'],
      judul: 'Analisis Akar Masalah dan Pengambilan Keputusan Berbasis Data',
      slug: 'analisis-akar-masalah-berbasis-data',
      deskripsi: 'Menggunakan metode 5 Whys, Fishbone Diagram, dan validasi data untuk memecahkan masalah.',
      konten: 'Materi ini melatih mahasiswa lintas jurusan membedakan gejala dan akar masalah, menyusun hipotesis, serta menguji solusi berdasarkan bukti kuantitatif.',
      tipe_materi: 'artikel',
      tingkat_kesulitan: 'dasar',
      url_sumber: 'https://asq.org/quality-resources/root-cause-analysis',
      estimasi_menit: 25,
      urutan: 7,
    },
    {
      kategoriSlug: 'organisasi-dan-kepemimpinan',
      skillSlugs: ['project-management', 'time-management', 'leadership'],
      judul: 'Manajemen Proyek Mahasiswa dengan Metode Agile & Kanban',
      slug: 'manajemen-proyek-agile-kanban',
      deskripsi: 'Mengelola tugas kepanitiaan, riset, dan proyek tim menggunakan sprint dan papan prioritas.',
      konten: 'Pelajari cara memecah target besar menjadi task terukur, memperkirakan beban kerja, dan melakukan retrospektif tim secara berkala.',
      tipe_materi: 'artikel',
      tingkat_kesulitan: 'menengah',
      url_sumber: 'https://www.atlassian.com/agile/kanban',
      estimasi_menit: 30,
      urutan: 8,
    },
  ];

  const materiMap = {};
  for (const ms of materiSpecs) {
    const [mRow] = await Materi.findOrCreate({
      where: { slug: ms.slug },
      defaults: {
        kategori_id: kategoriMap[ms.kategoriSlug].id,
        judul: ms.judul,
        slug: ms.slug,
        deskripsi: ms.deskripsi,
        konten: ms.konten,
        tipe_materi: ms.tipe_materi,
        tingkat_kesulitan: ms.tingkat_kesulitan,
        url_sumber: ms.url_sumber,
        estimasi_menit: ms.estimasi_menit,
        urutan: ms.urutan,
        is_published: true,
        created_by: adminUser.id,
      },
      transaction,
    });
    materiMap[ms.slug] = mRow;

    for (const sSlug of ms.skillSlugs) {
      await MateriSkill.findOrCreate({
        where: { materi_id: mRow.id, skill_id: skillMap[sSlug].id },
        defaults: { materi_id: mRow.id, skill_id: skillMap[sSlug].id, relevansi_bobot: 1.00 },
        transaction,
      });
    }
  }

  // 2. Tes Kemampuan + Soal + Opsi Jawaban
  const [tesWeb] = await TesKemampuan.findOrCreate({
    where: { judul: 'Tes Pemetaan Kompetensi Web & Database' },
    defaults: {
      skill_id: skillMap['web-development'].id,
      kategori_id: kategoriMap['teknologi-informasi'].id,
      judul: 'Tes Pemetaan Kompetensi Web & Database',
      deskripsi: 'Mengukur pemahaman dasar hingga menengah terkait pengembangan web, REST API, dan desain basis data relasional.',
      tingkat: 'campuran',
      durasi_menit: 20,
      passing_score: 70.00,
      is_published: true,
      created_by: adminUser.id,
    },
    transaction,
  });

  const tesWebQuestions = [
    {
      skill_id: skillMap['web-development'].id,
      pertanyaan: 'Status HTTP manakah yang paling tepat dikembalikan oleh REST API ketika resource baru berhasil dibuat melalui POST?',
      tingkat_kesulitan: 'dasar',
      bobot_nilai: 1.00,
      urutan: 1,
      pembahasan: 'HTTP 201 Created menandakan permintaan POST berhasil dan menghasilkan resource baru.',
      opsi: [
        { label: 'A', teks_opsi: '200 OK', is_benar: false },
        { label: 'B', teks_opsi: '201 Created', is_benar: true },
        { label: 'C', teks_opsi: '400 Bad Request', is_benar: false },
        { label: 'D', teks_opsi: '404 Not Found', is_benar: false },
      ],
    },
    {
      skill_id: skillMap['web-development'].id,
      pertanyaan: 'Apa fungsi utama middleware autentikasi JWT pada backend Express.js?',
      tingkat_kesulitan: 'menengah',
      bobot_nilai: 1.00,
      urutan: 2,
      pembahasan: 'Middleware memverifikasi tanda tangan token Bearer sebelum meneruskan request ke controller.',
      opsi: [
        { label: 'A', teks_opsi: 'Mengompres ukuran gambar yang diunggah', is_benar: false },
        { label: 'B', teks_opsi: 'Memverifikasi validitas token dan identitas role pengguna sebelum akses rute privat', is_benar: true },
        { label: 'C', teks_opsi: 'Membuat tabel database secara otomatis', is_benar: false },
        { label: 'D', teks_opsi: 'Mengubah CSS menjadi komponen React', is_benar: false },
      ],
    },
    {
      skill_id: skillMap['database'].id,
      pertanyaan: 'Mengapa engine InnoDB dipilih pada MySQL untuk aplikasi relasional seperti SkillPath?',
      tingkat_kesulitan: 'dasar',
      bobot_nilai: 1.00,
      urutan: 3,
      pembahasan: 'InnoDB mendukung transaksi ACID, row-level locking, dan constraint FOREIGN KEY.',
      opsi: [
        { label: 'A', teks_opsi: 'Karena tidak mendukung relasi antar tabel', is_benar: false },
        { label: 'B', teks_opsi: 'Karena mendukung transaksi ACID dan foreign key constraint', is_benar: true },
        { label: 'C', teks_opsi: 'Karena menyimpan data hanya di memori RAM tanpa disk', is_benar: false },
        { label: 'D', teks_opsi: 'Karena hanya bisa dipakai tanpa primary key', is_benar: false },
      ],
    },
    {
      skill_id: skillMap['database'].id,
      pertanyaan: 'Constraint apa yang mencegah mahasiswa mendaftarkan NIM yang sama pada perguruan tinggi yang sama?',
      tingkat_kesulitan: 'menengah',
      bobot_nilai: 1.00,
      urutan: 4,
      pembahasan: 'Composite UNIQUE constraint pada (perguruan_tinggi_id, nim) menjamin kombinasi PT dan NIM tidak duplikat.',
      opsi: [
        { label: 'A', teks_opsi: 'Composite UNIQUE KEY pada (perguruan_tinggi_id, nim)', is_benar: true },
        { label: 'B', teks_opsi: 'NOT NULL pada kolom bio', is_benar: false },
        { label: 'C', teks_opsi: 'DEFAULT CURRENT_TIMESTAMP', is_benar: false },
        { label: 'D', teks_opsi: 'ON DELETE SET NULL', is_benar: false },
      ],
    },
  ];

  const createdSoalTes = [];
  for (const q of tesWebQuestions) {
    const [soalRow] = await SoalTes.findOrCreate({
      where: { tes_id: tesWeb.id, urutan: q.urutan },
      defaults: {
        tes_id: tesWeb.id,
        skill_id: q.skill_id,
        pertanyaan: q.pertanyaan,
        tingkat_kesulitan: q.tingkat_kesulitan,
        bobot_nilai: q.bobot_nilai,
        urutan: q.urutan,
        pembahasan: q.pembahasan,
      },
      transaction,
    });
    const opsiRows = [];
    for (const op of q.opsi) {
      const [opRow] = await OpsiJawabanTes.findOrCreate({
        where: { soal_id: soalRow.id, label: op.label },
        defaults: { soal_id: soalRow.id, ...op },
        transaction,
      });
      opsiRows.push(opRow);
    }
    createdSoalTes.push({ soal: soalRow, opsiRows });
  }

  // Second test (Non-IT: Komunikasi & Analisis)
  const [tesKom] = await TesKemampuan.findOrCreate({
    where: { judul: 'Tes Kompetensi Komunikasi & Pemecahan Masalah' },
    defaults: {
      skill_id: skillMap['communication-skills'].id,
      kategori_id: kategoriMap['komunikasi'].id,
      judul: 'Tes Kompetensi Komunikasi & Pemecahan Masalah',
      deskripsi: 'Mengukur kesiapan mahasiswa dalam komunikasi efektif, presentasi, dan berpikir kritis.',
      tingkat: 'dasar',
      durasi_menit: 15,
      passing_score: 70.00,
      is_published: true,
      created_by: adminUser.id,
    },
    transaction,
  });

  const tesKomQuestions = [
    {
      skill_id: skillMap['communication-skills'].id,
      pertanyaan: 'Dalam active listening saat diskusi tim, langkah apa yang paling efektif untuk memastikan pesan dipahami dengan benar?',
      tingkat_kesulitan: 'dasar',
      urutan: 1,
      pembahasan: 'Melakukan parafrase atau merangkum kembali poin pembicara menghindari miskomunikasi.',
      opsi: [
        { label: 'A', teks_opsi: 'Langsung memotong pembicaraan saat punya ide baru', is_benar: false },
        { label: 'B', teks_opsi: 'Melakukan parafrase poin utama pembicara dan mengonfirmasinya', is_benar: true },
        { label: 'C', teks_opsi: 'Mengabaikan konteks non-verbal lawan bicara', is_benar: false },
        { label: 'D', teks_opsi: 'Menunda klarifikasi hingga proyek selesai', is_benar: false },
      ],
    },
    {
      skill_id: skillMap['critical-thinking'].id,
      pertanyaan: 'Ketika menemukan penurunan metrik keterlibatan pengguna pada proyek kampus, langkah berpikir kritis pertama adalah...',
      tingkat_kesulitan: 'dasar',
      urutan: 2,
      pembahasan: 'Mengumpulkan data pendukung dan memverifikasi penyebab sebelum mengambil kesimpulan.',
      opsi: [
        { label: 'A', teks_opsi: 'Mengumpulkan data log/survei dan menguji hipotesis akar masalah', is_benar: true },
        { label: 'B', teks_opsi: 'Menyalahkan anggota tim tanpa bukti', is_benar: false },
        { label: 'C', teks_opsi: 'Mengubah seluruh konsep secara terburu-buru', is_benar: false },
        { label: 'D', teks_opsi: 'Mengabaikan data dan mengandalkan asumsi pribadi', is_benar: false },
      ],
    },
  ];

  for (const q of tesKomQuestions) {
    const [soalRow] = await SoalTes.findOrCreate({
      where: { tes_id: tesKom.id, urutan: q.urutan },
      defaults: {
        tes_id: tesKom.id,
        skill_id: q.skill_id,
        pertanyaan: q.pertanyaan,
        tingkat_kesulitan: q.tingkat_kesulitan,
        bobot_nilai: 1.00,
        urutan: q.urutan,
        pembahasan: q.pembahasan,
      },
      transaction,
    });
    for (const op of q.opsi) {
      await OpsiJawabanTes.findOrCreate({
        where: { soal_id: soalRow.id, label: op.label },
        defaults: { soal_id: soalRow.id, ...op },
        transaction,
      });
    }
  }

  // 3. Kuis + Soal Kuis
  const [kuisWeb] = await Kuis.findOrCreate({
    where: { judul: 'Kuis Praktik REST API & Express' },
    defaults: {
      materi_id: materiMap['rest-api-nodejs-express'].id,
      skill_id: skillMap['web-development'].id,
      judul: 'Kuis Praktik REST API & Express',
      deskripsi: 'Evaluasi pemahaman materi REST API Node.js dan Express.',
      tingkat_kesulitan: 'menengah',
      durasi_menit: 10,
      passing_score: 70.00,
      is_published: true,
      created_by: adminUser.id,
    },
    transaction,
  });

  const kuisQuestions = [
    {
      pertanyaan: 'Library Node.js manakah yang digunakan pada SkillPath untuk menangani unggahan file multipart/form-data?',
      urutan: 1,
      pembahasan: 'Multer adalah middleware Express.js untuk menangani multipart/form-data dan file upload.',
      opsi: [
        { label: 'A', teks_opsi: 'bcrypt', is_benar: false },
        { label: 'B', teks_opsi: 'Multer', is_benar: true },
        { label: 'C', teks_opsi: 'Axios', is_benar: false },
        { label: 'D', teks_opsi: 'Recharts', is_benar: false },
      ],
    },
    {
      pertanyaan: 'Mengapa password pengguna wajib di-hash dengan bcrypt sebelum disimpan ke tabel users?',
      urutan: 2,
      pembahasan: 'Bcrypt menambahkan salt unik dan cost factor sehingga password asli tidak tersimpan dalam plaintext.',
      opsi: [
        { label: 'A', teks_opsi: 'Agar password dapat didekripsi kembali oleh admin', is_benar: false },
        { label: 'B', teks_opsi: 'Untuk melindungi kredensial pengguna menggunakan hash satu arah dengan salt', is_benar: true },
        { label: 'C', teks_opsi: 'Untuk memperpendek panjang query SQL', is_benar: false },
        { label: 'D', teks_opsi: 'Agar token JWT tidak perlu kadaluarsa', is_benar: false },
      ],
    },
  ];

  const createdSoalKuis = [];
  for (const q of kuisQuestions) {
    const [skRow] = await SoalKuis.findOrCreate({
      where: { kuis_id: kuisWeb.id, urutan: q.urutan },
      defaults: { kuis_id: kuisWeb.id, pertanyaan: q.pertanyaan, bobot_nilai: 1.00, urutan: q.urutan, pembahasan: q.pembahasan },
      transaction,
    });
    const opRows = [];
    for (const op of q.opsi) {
      const [opRow] = await OpsiJawabanKuis.findOrCreate({
        where: { soal_kuis_id: skRow.id, label: op.label },
        defaults: { soal_kuis_id: skRow.id, ...op },
        transaction,
      });
      opRows.push(opRow);
    }
    createdSoalKuis.push({ soal: skRow, opsiRows: opRows });
  }

  // 4. Target Skill Andi
  const andiTargets = [
    { skill: 'web-development', target_skor: 85.00, prioritas: 'tinggi' },
    { skill: 'database', target_skor: 80.00, prioritas: 'tinggi' },
    { skill: 'public-speaking', target_skor: 75.00, prioritas: 'sedang' },
  ];
  for (const t of andiTargets) {
    await TargetSkill.findOrCreate({
      where: { mahasiswa_id: andi.id, skill_id: skillMap[t.skill].id },
      defaults: {
        mahasiswa_id: andi.id,
        skill_id: skillMap[t.skill].id,
        target_skor: t.target_skor,
        prioritas: t.prioritas,
        status: 'aktif',
      },
      transaction,
    });
  }

  // 5. Demo Hasil Tes, Percobaan Kuis, Portofolio, Penilaian Mentor, Hasil Kompetensi, Jalur Belajar for Andi (only if not yet seeded)
  const existingHasil = await HasilTes.count({ where: { mahasiswa_id: andi.id }, transaction });
  if (existingHasil === 0) {
    const hasilTes = await HasilTes.create({
      mahasiswa_id: andi.id,
      tes_id: tesWeb.id,
      skor_total: 75.00,
      jumlah_benar: 3,
      jumlah_soal: 4,
      waktu_mulai: new Date(Date.now() - 86400000 * 3),
      waktu_selesai: new Date(Date.now() - 86400000 * 3 + 600000),
      status: 'selesai',
    }, { transaction });

    for (let i = 0; i < createdSoalTes.length; i++) {
      const item = createdSoalTes[i];
      const chosen = i < 3
        ? item.opsiRows.find((o) => o.is_benar)
        : item.opsiRows.find((o) => !o.is_benar);
      await DetailHasilTes.create({
        hasil_tes_id: hasilTes.id,
        soal_id: item.soal.id,
        opsi_dipilih_id: chosen.id,
        is_benar: chosen.is_benar,
        poin_diperoleh: chosen.is_benar ? 1.00 : 0.00,
      }, { transaction });
    }

    const percobaan = await PercobaanKuis.create({
      mahasiswa_id: andi.id,
      kuis_id: kuisWeb.id,
      skor: 100.00,
      jumlah_benar: 2,
      jumlah_soal: 2,
      lulus: true,
      waktu_mulai: new Date(Date.now() - 86400000 * 2),
      waktu_selesai: new Date(Date.now() - 86400000 * 2 + 300000),
    }, { transaction });

    for (const item of createdSoalKuis) {
      const correct = item.opsiRows.find((o) => o.is_benar);
      await JawabanKuis.create({
        percobaan_id: percobaan.id,
        soal_kuis_id: item.soal.id,
        opsi_dipilih_id: correct.id,
        is_benar: true,
      }, { transaction });
    }

    const porto1 = await Portofolio.create({
      mahasiswa_id: andi.id,
      skill_id: skillMap['web-development'].id,
      judul: 'Sistem Informasi Agenda Kegiatan Himpunan Mahasiswa',
      deskripsi: 'Aplikasi web full-stack berbasis React dan Express untuk pengelolaan acara mahasiswa serta absensi QR.',
      tautan_eksternal: 'https://github.com/andi-demo/agenda-hima-web',
      jenis_tautan: 'github',
      skor_sistem: 80.00,
      skor_akhir: 84.00,
      status_penilaian: 'dinilai_mentor',
    }, { transaction });

    await Portofolio.create({
      mahasiswa_id: andi.id,
      skill_id: skillMap['database'].id,
      judul: 'Perancangan Skema Database Perpustakaan Kampus',
      deskripsi: 'ERD ter-normalisasi hingga 3NF beserta skrip query laporan peminjaman buku.',
      tautan_eksternal: 'https://github.com/andi-demo/db-perpustakaan',
      jenis_tautan: 'github',
      skor_sistem: 72.00,
      skor_akhir: 72.00,
      status_penilaian: 'menunggu',
    }, { transaction });

    const penilaian = await PenilaianPortofolio.create({
      portofolio_id: porto1.id,
      mentor_id: mentor1.id,
      skor_total: 86.67,
      komentar: 'Struktur kode sudah rapi dan endpoint REST API mudah diikuti. Dokumentasi README sangat membantu.',
      saran_perbaikan: 'Tambahkan unit test untuk validasi input dan pagination pada daftar kegiatan.',
      status: 'selesai',
    }, { transaction });

    const kEntries = Object.values(kriteriaMap);
    const sampleScores = [88, 86, 85, 88];
    for (let i = 0; i < kEntries.length; i++) {
      await DetailPenilaian.create({
        penilaian_id: penilaian.id,
        kriteria_id: kEntries[i].id,
        skor: sampleScores[i] || 85,
        catatan: 'Memenuhi standar dengan baik.',
      }, { transaction });
    }

    // Hasil Kompetensi awal Andi
    // Web Dev: Tes 100 (2/2 soal web), Kuis 100, Porto gabungan 84 -> 100*0.4 + 100*0.3 + 84*0.3 = 95.20? Or Tes 75 overall: let's store realistic scores matching formula!
    // Wait: Tes Web had 2 web questions (both true = 100) and 2 database questions (1 true, 1 false = 50).
    // Web Dev: Tes 100, Kuis 100, Porto (40% sistem 80 + 60% mentor 86.67 = 84.00) -> 100*0.4 + 100*0.3 + 84*0.3 = 95.20 -> Sangat baik!
    // Database: Tes 50, Kuis null, Porto sistem 72 -> normalized 40/(40+30)=57.14% * 50 + 30/70 * 72 = 59.43 -> Berkembang (Target 80, Gap 20.57)
    // Public Speaking: belum ada evaluasi -> 0 -> Perlu ditingkatkan (Target 75, Gap 75)
    await HasilKompetensi.create({
      mahasiswa_id: andi.id,
      skill_id: skillMap['web-development'].id,
      skor_tes: 100.00,
      skor_kuis: 100.00,
      skor_portofolio_sistem: 80.00,
      skor_portofolio_mentor: 86.67,
      skor_portofolio_gabungan: 84.00,
      skor_akhir: 95.20,
      target_skor: 85.00,
      gap_skor: -10.20,
      status_kompetensi: 'sangat_baik',
    }, { transaction });

    await HasilKompetensi.create({
      mahasiswa_id: andi.id,
      skill_id: skillMap['database'].id,
      skor_tes: 50.00,
      skor_kuis: null,
      skor_portofolio_sistem: 72.00,
      skor_portofolio_mentor: null,
      skor_portofolio_gabungan: 72.00,
      skor_akhir: 59.43,
      target_skor: 80.00,
      gap_skor: 20.57,
      status_kompetensi: 'berkembang',
    }, { transaction });

    await HasilKompetensi.create({
      mahasiswa_id: andi.id,
      skill_id: skillMap['public-speaking'].id,
      skor_tes: null,
      skor_kuis: null,
      skor_portofolio_sistem: null,
      skor_portofolio_mentor: null,
      skor_portofolio_gabungan: null,
      skor_akhir: 0.00,
      target_skor: 75.00,
      gap_skor: 75.00,
      status_kompetensi: 'perlu_ditingkatkan',
    }, { transaction });

    // Riwayat Progress
    await RiwayatProgress.bulkCreate([
      {
        mahasiswa_id: andi.id,
        skill_id: skillMap['web-development'].id,
        sumber_evaluasi: 'tes',
        referensi_id: hasilTes.id,
        skor_tes: 100.00,
        skor_akhir: 100.00,
        status_kompetensi: 'sangat_baik',
        catatan: 'Evaluasi tes awal Web Development',
        dicatat_pada: new Date(Date.now() - 86400000 * 3),
      },
      {
        mahasiswa_id: andi.id,
        skill_id: skillMap['database'].id,
        sumber_evaluasi: 'tes',
        referensi_id: hasilTes.id,
        skor_tes: 50.00,
        skor_akhir: 50.00,
        status_kompetensi: 'berkembang',
        catatan: 'Evaluasi tes awal Database',
        dicatat_pada: new Date(Date.now() - 86400000 * 3),
      },
      {
        mahasiswa_id: andi.id,
        skill_id: skillMap['database'].id,
        sumber_evaluasi: 'portofolio_sistem',
        referensi_id: null,
        skor_tes: 50.00,
        skor_portofolio: 72.00,
        skor_akhir: 59.43,
        status_kompetensi: 'berkembang',
        catatan: 'Peningkatan skor setelah mengunggah portofolio Database',
        dicatat_pada: new Date(Date.now() - 86400000 * 1),
      },
    ], { transaction });

    // Jalur Belajar Adaptif Awal
    const jalur = await JalurBelajar.create({
      mahasiswa_id: andi.id,
      versi: 1,
      judul: 'Jalur Belajar Adaptif #1 - Andi Wijaya',
      ringkasan: 'Diprioritaskan pada Public Speaking (gap 75.00) dan Database (gap 20.57).',
      status: 'aktif',
      alasan_pembaruan: 'Inisialisasi jalur belajar dari target kompetensi dan asesmen awal.',
    }, { transaction });

    await DetailJalurBelajar.bulkCreate([
      {
        jalur_id: jalur.id,
        skill_id: skillMap['public-speaking'].id,
        materi_id: materiMap['teknik-presentasi-public-speaking'].id,
        urutan: 1,
        tingkat_kesulitan: 'dasar',
        status_materi: 'sedang_dipelajari',
        alasan_rekomendasi: 'Gap kompetensi terbesar (75.00 poin) pada target Public Speaking; dimulai dari materi tingkat dasar.',
        skor_gap_saat_itu: 75.00,
      },
      {
        jalur_id: jalur.id,
        skill_id: skillMap['database'].id,
        materi_id: materiMap['desain-relasi-database-mysql'].id,
        urutan: 2,
        tingkat_kesulitan: 'dasar',
        status_materi: 'belum_mulai',
        alasan_rekomendasi: 'Skor Database saat ini 59.43 dari target 80.00 (gap 20.57); memperkuat fondasi relasi dan indexing.',
        skor_gap_saat_itu: 20.57,
      },
      {
        jalur_id: jalur.id,
        skill_id: skillMap['database'].id,
        materi_id: materiMap['rest-api-nodejs-express'].id,
        urutan: 3,
        tingkat_kesulitan: 'menengah',
        status_materi: 'belum_mulai',
        alasan_rekomendasi: 'Materi lanjutan praktik integrasi Database pada REST API untuk menutup sisa gap kompetensi.',
        skor_gap_saat_itu: 20.57,
      },
    ], { transaction });
  }
}

module.exports = { seedDemoActivity };
