-- ============================================================================
-- SkillPath Database Schema (skillpath_db)
-- Platform Pemetaan Kompetensi dan Rekomendasi Pengembangan Skill Mahasiswa
-- Engine: InnoDB | Charset: utf8mb4 | Compatible with MySQL 8.0 & MariaDB 10.4+
-- Total Tables: 32
--
-- Catatan Penyesuaian Teknis Urutan & Relasi:
-- 1. Tabel `materi` dan `materi_skill` dibuat sebelum `kuis` karena `kuis.materi_id`
--    mereferensikan `materi(id)` agar tidak terjadi forward foreign key error.
-- 2. Tabel `chatbot_intent` dibuat sebelum `chatbot_faq` dan `riwayat_chat`
--    karena keduanya memiliki foreign key opsional ke `chatbot_intent(id)`.
-- 3. `hasil_kompetensi` memisahkan `skor_portofolio_sistem`, `skor_portofolio_mentor`,
--    dan `skor_portofolio_gabungan` sesuai aturan penggabungan skor yang konsisten.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `skillpath_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `skillpath_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `riwayat_chat`;
DROP TABLE IF EXISTS `chatbot_faq`;
DROP TABLE IF EXISTS `chatbot_intent`;
DROP TABLE IF EXISTS `riwayat_progress`;
DROP TABLE IF EXISTS `detail_jalur_belajar`;
DROP TABLE IF EXISTS `jalur_belajar`;
DROP TABLE IF EXISTS `hasil_kompetensi`;
DROP TABLE IF EXISTS `detail_penilaian`;
DROP TABLE IF EXISTS `penilaian_portofolio`;
DROP TABLE IF EXISTS `kriteria_penilaian`;
DROP TABLE IF EXISTS `file_portofolio`;
DROP TABLE IF EXISTS `portofolio`;
DROP TABLE IF EXISTS `jawaban_kuis`;
DROP TABLE IF EXISTS `percobaan_kuis`;
DROP TABLE IF EXISTS `opsi_jawaban_kuis`;
DROP TABLE IF EXISTS `soal_kuis`;
DROP TABLE IF EXISTS `kuis`;
DROP TABLE IF EXISTS `materi_skill`;
DROP TABLE IF EXISTS `materi`;
DROP TABLE IF EXISTS `detail_hasil_tes`;
DROP TABLE IF EXISTS `hasil_tes`;
DROP TABLE IF EXISTS `opsi_jawaban_tes`;
DROP TABLE IF EXISTS `soal_tes`;
DROP TABLE IF EXISTS `tes_kemampuan`;
DROP TABLE IF EXISTS `target_skill`;
DROP TABLE IF EXISTS `skill_prasyarat`;
DROP TABLE IF EXISTS `skill`;
DROP TABLE IF EXISTS `kategori_skill`;
DROP TABLE IF EXISTS `mentor`;
DROP TABLE IF EXISTS `mahasiswa`;
DROP TABLE IF EXISTS `perguruan_tinggi`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. users
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_lengkap` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('mahasiswa', 'mentor', 'admin') NOT NULL DEFAULT 'mahasiswa',
  `avatar_url` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. perguruan_tinggi
CREATE TABLE `perguruan_tinggi` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_pt` VARCHAR(30) NULL,
  `nama_pt` VARCHAR(200) NOT NULL,
  `singkatan` VARCHAR(30) NULL,
  `jenis` ENUM('universitas', 'institut', 'politeknik', 'sekolah_tinggi', 'akademi') NOT NULL DEFAULT 'universitas',
  `kota` VARCHAR(100) NULL,
  `provinsi` VARCHAR(100) NULL,
  `website` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pt_nama` (`nama_pt`),
  UNIQUE KEY `uq_pt_kode` (`kode_pt`),
  KEY `idx_pt_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. mahasiswa (One-to-One with users, Many-to-One with perguruan_tinggi)
CREATE TABLE `mahasiswa` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `perguruan_tinggi_id` INT UNSIGNED NOT NULL,
  `nim` VARCHAR(50) NOT NULL,
  `program_studi` VARCHAR(150) NOT NULL,
  `semester` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `bio` TEXT NULL,
  `minat_karir` VARCHAR(200) NULL,
  `target_skor_default` DECIMAL(5,2) NOT NULL DEFAULT 75.00,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_mahasiswa_user` (`user_id`),
  UNIQUE KEY `uq_mahasiswa_pt_nim` (`perguruan_tinggi_id`, `nim`),
  KEY `idx_mahasiswa_prodi` (`program_studi`),
  CONSTRAINT `fk_mahasiswa_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_mahasiswa_pt` FOREIGN KEY (`perguruan_tinggi_id`) REFERENCES `perguruan_tinggi` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. mentor (One-to-One with users)
CREATE TABLE `mentor` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `perguruan_tinggi_id` INT UNSIGNED NULL,
  `keahlian_utama` VARCHAR(150) NOT NULL,
  `instansi` VARCHAR(150) NULL,
  `jabatan` VARCHAR(150) NULL,
  `pengalaman_tahun` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `bio` TEXT NULL,
  `linkedin_url` VARCHAR(255) NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_mentor_user` (`user_id`),
  KEY `idx_mentor_verified` (`is_verified`),
  KEY `idx_mentor_pt` (`perguruan_tinggi_id`),
  CONSTRAINT `fk_mentor_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_mentor_pt` FOREIGN KEY (`perguruan_tinggi_id`) REFERENCES `perguruan_tinggi` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. kategori_skill
CREATE TABLE `kategori_skill` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_kategori` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(140) NOT NULL,
  `deskripsi` TEXT NULL,
  `ikon` VARCHAR(60) NULL,
  `urutan` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_kategori_nama` (`nama_kategori`),
  UNIQUE KEY `uq_kategori_slug` (`slug`),
  KEY `idx_kategori_urutan` (`urutan`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. skill
CREATE TABLE `skill` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kategori_id` INT UNSIGNED NOT NULL,
  `nama_skill` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(140) NOT NULL,
  `deskripsi` TEXT NULL,
  `tingkat_dasar` ENUM('dasar', 'menengah', 'lanjut') NOT NULL DEFAULT 'dasar',
  `target_skor_sistem` DECIMAL(5,2) NOT NULL DEFAULT 75.00,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_skill_slug` (`slug`),
  UNIQUE KEY `uq_skill_kategori_nama` (`kategori_id`, `nama_skill`),
  KEY `idx_skill_kategori_active` (`kategori_id`, `is_active`),
  CONSTRAINT `fk_skill_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_skill` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. skill_prasyarat
CREATE TABLE `skill_prasyarat` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `skill_id` INT UNSIGNED NOT NULL,
  `prasyarat_skill_id` INT UNSIGNED NOT NULL,
  `skor_minimum` DECIMAL(5,2) NOT NULL DEFAULT 60.00,
  `wajib` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_skill_prasyarat` (`skill_id`, `prasyarat_skill_id`),
  KEY `idx_prasyarat_ref` (`prasyarat_skill_id`),
  CONSTRAINT `fk_prasyarat_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_prasyarat_required` FOREIGN KEY (`prasyarat_skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. target_skill
CREATE TABLE `target_skill` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `target_skor` DECIMAL(5,2) NOT NULL DEFAULT 80.00,
  `prioritas` ENUM('rendah', 'sedang', 'tinggi') NOT NULL DEFAULT 'sedang',
  `status` ENUM('aktif', 'tercapai', 'ditunda') NOT NULL DEFAULT 'aktif',
  `tanggal_target` DATE NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_target_mhs_skill` (`mahasiswa_id`, `skill_id`),
  KEY `idx_target_mhs_status` (`mahasiswa_id`, `status`),
  KEY `idx_target_skill` (`skill_id`),
  CONSTRAINT `fk_target_mahasiswa` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_target_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. tes_kemampuan
CREATE TABLE `tes_kemampuan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `skill_id` INT UNSIGNED NULL,
  `kategori_id` INT UNSIGNED NULL,
  `judul` VARCHAR(200) NOT NULL,
  `deskripsi` TEXT NULL,
  `tingkat` ENUM('dasar', 'menengah', 'lanjut', 'campuran') NOT NULL DEFAULT 'campuran',
  `durasi_menit` INT UNSIGNED NOT NULL DEFAULT 30,
  `passing_score` DECIMAL(5,2) NOT NULL DEFAULT 70.00,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by` INT UNSIGNED NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tes_skill` (`skill_id`),
  KEY `idx_tes_kategori` (`kategori_id`),
  KEY `idx_tes_published` (`is_published`),
  CONSTRAINT `fk_tes_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tes_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_skill` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tes_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. soal_tes
CREATE TABLE `soal_tes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tes_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `pertanyaan` TEXT NOT NULL,
  `tingkat_kesulitan` ENUM('dasar', 'menengah', 'lanjut') NOT NULL DEFAULT 'dasar',
  `bobot_nilai` DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  `urutan` INT UNSIGNED NOT NULL DEFAULT 1,
  `pembahasan` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soal_tes_urutan` (`tes_id`, `urutan`),
  KEY `idx_soal_tes_skill` (`skill_id`),
  CONSTRAINT `fk_soal_tes` FOREIGN KEY (`tes_id`) REFERENCES `tes_kemampuan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_soal_tes_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. opsi_jawaban_tes
CREATE TABLE `opsi_jawaban_tes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `soal_id` INT UNSIGNED NOT NULL,
  `label` CHAR(1) NOT NULL,
  `teks_opsi` TEXT NOT NULL,
  `is_benar` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_opsi_tes_soal_label` (`soal_id`, `label`),
  CONSTRAINT `fk_opsi_tes_soal` FOREIGN KEY (`soal_id`) REFERENCES `soal_tes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. hasil_tes
CREATE TABLE `hasil_tes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `tes_id` INT UNSIGNED NOT NULL,
  `skor_total` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `jumlah_benar` INT UNSIGNED NOT NULL DEFAULT 0,
  `jumlah_soal` INT UNSIGNED NOT NULL DEFAULT 0,
  `waktu_mulai` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `waktu_selesai` DATETIME NULL,
  `status` ENUM('berlangsung', 'selesai') NOT NULL DEFAULT 'selesai',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_hasil_tes_mhs` (`mahasiswa_id`, `tes_id`, `waktu_selesai`),
  KEY `idx_hasil_tes_ref` (`tes_id`),
  CONSTRAINT `fk_hasil_tes_mhs` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_hasil_tes_ref` FOREIGN KEY (`tes_id`) REFERENCES `tes_kemampuan` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. detail_hasil_tes
CREATE TABLE `detail_hasil_tes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `hasil_tes_id` INT UNSIGNED NOT NULL,
  `soal_id` INT UNSIGNED NOT NULL,
  `opsi_dipilih_id` INT UNSIGNED NULL,
  `is_benar` TINYINT(1) NOT NULL DEFAULT 0,
  `poin_diperoleh` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_detail_hasil_soal` (`hasil_tes_id`, `soal_id`),
  KEY `idx_detail_hasil_opsi` (`opsi_dipilih_id`),
  CONSTRAINT `fk_detail_hasil_tes` FOREIGN KEY (`hasil_tes_id`) REFERENCES `hasil_tes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_hasil_soal` FOREIGN KEY (`soal_id`) REFERENCES `soal_tes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_hasil_opsi` FOREIGN KEY (`opsi_dipilih_id`) REFERENCES `opsi_jawaban_tes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. materi (created before kuis because kuis references materi)
CREATE TABLE `materi` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kategori_id` INT UNSIGNED NOT NULL,
  `judul` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `deskripsi` TEXT NULL,
  `konten` LONGTEXT NULL,
  `tipe_materi` ENUM('artikel', 'video', 'dokumen', 'tautan') NOT NULL DEFAULT 'artikel',
  `tingkat_kesulitan` ENUM('dasar', 'menengah', 'lanjut') NOT NULL DEFAULT 'dasar',
  `url_sumber` VARCHAR(500) NULL,
  `file_path` VARCHAR(500) NULL,
  `estimasi_menit` INT UNSIGNED NOT NULL DEFAULT 15,
  `urutan` INT NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by` INT UNSIGNED NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_materi_slug` (`slug`),
  KEY `idx_materi_kat_tingkat` (`kategori_id`, `tingkat_kesulitan`, `is_published`),
  CONSTRAINT `fk_materi_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_skill` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_materi_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. materi_skill
CREATE TABLE `materi_skill` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `materi_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `relevansi_bobot` DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_materi_skill` (`materi_id`, `skill_id`),
  KEY `idx_materi_skill_ref` (`skill_id`),
  CONSTRAINT `fk_materi_skill_materi` FOREIGN KEY (`materi_id`) REFERENCES `materi` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_materi_skill_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. kuis
CREATE TABLE `kuis` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `materi_id` INT UNSIGNED NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `judul` VARCHAR(200) NOT NULL,
  `deskripsi` TEXT NULL,
  `tingkat_kesulitan` ENUM('dasar', 'menengah', 'lanjut') NOT NULL DEFAULT 'dasar',
  `durasi_menit` INT UNSIGNED NOT NULL DEFAULT 15,
  `passing_score` DECIMAL(5,2) NOT NULL DEFAULT 70.00,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by` INT UNSIGNED NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_kuis_materi` (`materi_id`),
  KEY `idx_kuis_skill` (`skill_id`),
  KEY `idx_kuis_published` (`is_published`),
  CONSTRAINT `fk_kuis_materi` FOREIGN KEY (`materi_id`) REFERENCES `materi` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_kuis_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_kuis_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. soal_kuis
CREATE TABLE `soal_kuis` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kuis_id` INT UNSIGNED NOT NULL,
  `pertanyaan` TEXT NOT NULL,
  `bobot_nilai` DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  `urutan` INT UNSIGNED NOT NULL DEFAULT 1,
  `pembahasan` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soal_kuis_urutan` (`kuis_id`, `urutan`),
  CONSTRAINT `fk_soal_kuis` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. opsi_jawaban_kuis
CREATE TABLE `opsi_jawaban_kuis` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `soal_kuis_id` INT UNSIGNED NOT NULL,
  `label` CHAR(1) NOT NULL,
  `teks_opsi` TEXT NOT NULL,
  `is_benar` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_opsi_kuis_label` (`soal_kuis_id`, `label`),
  CONSTRAINT `fk_opsi_kuis_soal` FOREIGN KEY (`soal_kuis_id`) REFERENCES `soal_kuis` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. percobaan_kuis
CREATE TABLE `percobaan_kuis` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `kuis_id` INT UNSIGNED NOT NULL,
  `skor` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `jumlah_benar` INT UNSIGNED NOT NULL DEFAULT 0,
  `jumlah_soal` INT UNSIGNED NOT NULL DEFAULT 0,
  `lulus` TINYINT(1) NOT NULL DEFAULT 0,
  `waktu_mulai` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `waktu_selesai` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_percobaan_mhs_kuis` (`mahasiswa_id`, `kuis_id`, `waktu_selesai`),
  CONSTRAINT `fk_percobaan_mhs` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_percobaan_kuis` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. jawaban_kuis
CREATE TABLE `jawaban_kuis` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `percobaan_id` INT UNSIGNED NOT NULL,
  `soal_kuis_id` INT UNSIGNED NOT NULL,
  `opsi_dipilih_id` INT UNSIGNED NULL,
  `is_benar` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_jawaban_kuis` (`percobaan_id`, `soal_kuis_id`),
  KEY `idx_jawaban_kuis_opsi` (`opsi_dipilih_id`),
  CONSTRAINT `fk_jawaban_percobaan` FOREIGN KEY (`percobaan_id`) REFERENCES `percobaan_kuis` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_jawaban_soal` FOREIGN KEY (`soal_kuis_id`) REFERENCES `soal_kuis` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_jawaban_opsi` FOREIGN KEY (`opsi_dipilih_id`) REFERENCES `opsi_jawaban_kuis` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. portofolio
CREATE TABLE `portofolio` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `judul` VARCHAR(200) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `tautan_eksternal` VARCHAR(500) NULL,
  `jenis_tautan` ENUM('github', 'behance', 'youtube', 'website', 'lainnya') NULL,
  `skor_sistem` DECIMAL(5,2) NULL,
  `skor_akhir` DECIMAL(5,2) NULL,
  `status_penilaian` ENUM('menunggu', 'dinilai_sistem', 'dinilai_mentor', 'revisi') NOT NULL DEFAULT 'menunggu',
  `tanggal_unggah` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_porto_mhs_skill` (`mahasiswa_id`, `skill_id`),
  KEY `idx_porto_status` (`status_penilaian`),
  CONSTRAINT `fk_porto_mhs` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_porto_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. file_portofolio
CREATE TABLE `file_portofolio` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `portofolio_id` INT UNSIGNED NOT NULL,
  `nama_file_asli` VARCHAR(255) NOT NULL,
  `nama_file_simpan` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `mime_type` VARCHAR(100) NOT NULL,
  `ukuran_byte` BIGINT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_file_porto` (`portofolio_id`),
  CONSTRAINT `fk_file_porto` FOREIGN KEY (`portofolio_id`) REFERENCES `portofolio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. kriteria_penilaian
CREATE TABLE `kriteria_penilaian` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_kriteria` VARCHAR(150) NOT NULL,
  `deskripsi` TEXT NULL,
  `bobot_persen` DECIMAL(5,2) NOT NULL DEFAULT 25.00,
  `skor_maksimal` DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_kriteria_nama` (`nama_kriteria`),
  KEY `idx_kriteria_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 24. penilaian_portofolio
CREATE TABLE `penilaian_portofolio` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `portofolio_id` INT UNSIGNED NOT NULL,
  `mentor_id` INT UNSIGNED NOT NULL,
  `skor_total` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `komentar` TEXT NULL,
  `saran_perbaikan` TEXT NULL,
  `status` ENUM('selesai', 'revisi') NOT NULL DEFAULT 'selesai',
  `dinilai_pada` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_penilaian_porto_mentor` (`portofolio_id`, `mentor_id`),
  KEY `idx_penilaian_mentor_tgl` (`mentor_id`, `dinilai_pada`),
  CONSTRAINT `fk_penilaian_porto` FOREIGN KEY (`portofolio_id`) REFERENCES `portofolio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_penilaian_mentor` FOREIGN KEY (`mentor_id`) REFERENCES `mentor` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 25. detail_penilaian
CREATE TABLE `detail_penilaian` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `penilaian_id` INT UNSIGNED NOT NULL,
  `kriteria_id` INT UNSIGNED NOT NULL,
  `skor` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `catatan` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_detail_penilaian_kriteria` (`penilaian_id`, `kriteria_id`),
  KEY `idx_detail_penilaian_krit` (`kriteria_id`),
  CONSTRAINT `fk_detail_penilaian` FOREIGN KEY (`penilaian_id`) REFERENCES `penilaian_portofolio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_kriteria` FOREIGN KEY (`kriteria_id`) REFERENCES `kriteria_penilaian` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 26. hasil_kompetensi
CREATE TABLE `hasil_kompetensi` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `skor_tes` DECIMAL(5,2) NULL,
  `skor_kuis` DECIMAL(5,2) NULL,
  `skor_portofolio_sistem` DECIMAL(5,2) NULL,
  `skor_portofolio_mentor` DECIMAL(5,2) NULL,
  `skor_portofolio_gabungan` DECIMAL(5,2) NULL,
  `skor_akhir` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `target_skor` DECIMAL(5,2) NOT NULL DEFAULT 75.00,
  `gap_skor` DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  `status_kompetensi` ENUM('perlu_ditingkatkan', 'berkembang', 'baik', 'sangat_baik') NOT NULL DEFAULT 'perlu_ditingkatkan',
  `terakhir_dihitung` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_hasil_komp_mhs_skill` (`mahasiswa_id`, `skill_id`),
  KEY `idx_hasil_komp_status` (`mahasiswa_id`, `status_kompetensi`),
  CONSTRAINT `fk_hasil_komp_mhs` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_hasil_komp_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 27. jalur_belajar
CREATE TABLE `jalur_belajar` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `versi` INT UNSIGNED NOT NULL DEFAULT 1,
  `judul` VARCHAR(200) NOT NULL,
  `ringkasan` TEXT NULL,
  `status` ENUM('aktif', 'arsip', 'selesai') NOT NULL DEFAULT 'aktif',
  `alasan_pembaruan` VARCHAR(255) NULL,
  `dibuat_pada` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_jalur_mhs_status` (`mahasiswa_id`, `status`),
  CONSTRAINT `fk_jalur_mhs` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 28. detail_jalur_belajar
CREATE TABLE `detail_jalur_belajar` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `jalur_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `materi_id` INT UNSIGNED NOT NULL,
  `urutan` INT UNSIGNED NOT NULL DEFAULT 1,
  `tingkat_kesulitan` ENUM('dasar', 'menengah', 'lanjut') NOT NULL DEFAULT 'dasar',
  `status_materi` ENUM('belum_mulai', 'sedang_dipelajari', 'selesai', 'dilewati') NOT NULL DEFAULT 'belum_mulai',
  `alasan_rekomendasi` TEXT NOT NULL,
  `skor_gap_saat_itu` DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  `selesai_pada` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_detail_jalur_materi` (`jalur_id`, `materi_id`, `skill_id`),
  KEY `idx_detail_jalur_urutan` (`jalur_id`, `urutan`),
  KEY `idx_detail_jalur_skill` (`skill_id`),
  CONSTRAINT `fk_detail_jalur` FOREIGN KEY (`jalur_id`) REFERENCES `jalur_belajar` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_jalur_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_jalur_materi` FOREIGN KEY (`materi_id`) REFERENCES `materi` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 29. riwayat_progress
CREATE TABLE `riwayat_progress` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mahasiswa_id` INT UNSIGNED NOT NULL,
  `skill_id` INT UNSIGNED NOT NULL,
  `sumber_evaluasi` ENUM('tes', 'kuis', 'portofolio_sistem', 'portofolio_mentor', 'penyesuaian') NOT NULL,
  `referensi_id` INT UNSIGNED NULL,
  `skor_tes` DECIMAL(5,2) NULL,
  `skor_kuis` DECIMAL(5,2) NULL,
  `skor_portofolio` DECIMAL(5,2) NULL,
  `skor_akhir` DECIMAL(5,2) NOT NULL,
  `status_kompetensi` ENUM('perlu_ditingkatkan', 'berkembang', 'baik', 'sangat_baik') NOT NULL,
  `catatan` VARCHAR(255) NULL,
  `dicatat_pada` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_riwayat_mhs_skill_tgl` (`mahasiswa_id`, `skill_id`, `dicatat_pada`),
  CONSTRAINT `fk_riwayat_mhs` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_riwayat_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 30. chatbot_intent (created before chatbot_faq & riwayat_chat)
CREATE TABLE `chatbot_intent` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_intent` VARCHAR(100) NOT NULL,
  `deskripsi` TEXT NULL,
  `kata_kunci` TEXT NOT NULL,
  `contoh_pertanyaan` TEXT NULL,
  `handler_key` VARCHAR(100) NOT NULL,
  `prioritas` INT NOT NULL DEFAULT 10,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_intent_nama` (`nama_intent`),
  KEY `idx_intent_active_prio` (`is_active`, `prioritas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 31. chatbot_faq
CREATE TABLE `chatbot_faq` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `intent_id` INT UNSIGNED NULL,
  `pertanyaan` VARCHAR(255) NOT NULL,
  `jawaban` TEXT NOT NULL,
  `kata_kunci` TEXT NULL,
  `kategori` VARCHAR(100) NOT NULL DEFAULT 'umum',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_faq_kategori_active` (`kategori`, `is_active`),
  KEY `idx_faq_intent` (`intent_id`),
  CONSTRAINT `fk_faq_intent` FOREIGN KEY (`intent_id`) REFERENCES `chatbot_intent` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 32. riwayat_chat
CREATE TABLE `riwayat_chat` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `intent_id` INT UNSIGNED NULL,
  `session_id` VARCHAR(100) NOT NULL,
  `pengirim` ENUM('user', 'bot') NOT NULL,
  `pesan` TEXT NOT NULL,
  `metadata_json` TEXT NULL,
  `dikirim_pada` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_chat_user_session` (`user_id`, `session_id`, `dikirim_pada`),
  KEY `idx_chat_intent` (`intent_id`),
  CONSTRAINT `fk_chat_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_chat_intent` FOREIGN KEY (`intent_id`) REFERENCES `chatbot_intent` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
