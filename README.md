# SkillPath — Platform Pemetaan Kompetensi dan Rekomendasi Pengembangan Skill Mahasiswa

SkillPath adalah platform full-stack berbasis web untuk membantu mahasiswa dari berbagai perguruan tinggi dan jurusan mengenali kemampuan, mengukur kompetensi (tes, kuis, portofolio), menganalisis kesenjangan (*Skill Gap Analysis*), dan menyusun jalur belajar adaptif serta konsultasi melalui **SkillBot**.

## Teknologi

- **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Sequelize ORM, REST API, JWT, bcrypt, Multer
- **Database:** MySQL (`skillpath_db`, InnoDB, 32 tabel)

## Fitur Utama

1. **Multi-Kampus & Lintas Jurusan**
   - 136 perguruan tinggi negeri (Universitas, Institut, Politeknik Negeri di Indonesia) serta opsi **Other (Ketik Manual)** saat registrasi atau edit profil.
   - 6 kategori bidang keahlian awal & 30 kompetensi (TI, Desain & Kreativitas, Bisnis & Kewirausahaan, Komunikasi, Penelitian & Analisis, Organisasi & Kepemimpinan) yang dapat dikelola penuh oleh Admin.
2. **Penilaian Kompetensi Gabungan (`competencyService.js`)**
   - Bobot awal: **Tes Kemampuan (40%) + Kuis (30%) + Portofolio (30%)**.
   - Normalisasi bobot otomatis jika salah satu komponen belum tersedia.
   - Pemisahan skor portofolio sistem dan skor mentor tanpa penghitungan ganda.
3. **Skill Gap Analysis & Adaptive Learning Path (`learningPathService.js`)**
   - `Gap = Target Kompetensi - Skor Saat Ini` dengan klasifikasi status: *Perlu ditingkatkan (0–49)*, *Berkembang (50–69)*, *Baik (70–84)*, *Sangat baik (85–100)*.
   - Jalur belajar tersusun otomatis berdasarkan prasyarat skill, gap terbesar, dan tingkat kesulitan, serta menyimpan riwayat versi pembaruan.
4. **SkillBot Berbasis Database (`skillbotService.js`)**
   - Pencocokan intent, kata kunci, dan basis pengetahuan FAQ dengan query Sequelize aman yang terikat pada akun mahasiswa yang sedang login.
5. **Dua Role Aktif di UI (RBAC):** Mahasiswa (lengkap dengan unggah/edit foto profil) dan Admin (statistik, CRUD seluruh data master, serta pengelolaan kriteria & penilaian otomatis portofolio).

## Cara Instalasi dan Menjalankan Aplikasi

### 1. Prasyarat
- Node.js v18+ & npm
- MySQL / MariaDB (misalnya melalui XAMPP) aktif pada port `3306`

### 2. Setup Backend & Database
```bash
cd backend
cp .env.example .env
# Sesuaikan DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, dan JWT_SECRET pada .env
npm install
npm run db:setup
npm run dev
```
Atau impor manual `database/skillpath_db.sql` ke MySQL lalu jalankan `npm run seed`.

### 3. Setup Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Aplikasi frontend berjalan di `http://localhost:5173` dan backend API di `http://localhost:5000`.
- **Login Mahasiswa:** `http://localhost:5173/login`
- **Registrasi Mahasiswa:** `http://localhost:5173/register`
- **Login Administrator (Terpisah):** `http://localhost:5173/admin/login`

## Akun Demo (Lingkungan Lokal)

> **Catatan Keamanan:** Kredensial berikut hanya untuk demonstrasi lokal dan wajib diganti pada lingkungan produksi.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@skillpath.id` | `AdminSkillPath2026!` |
| Mahasiswa (UI) | `andi.mahasiswa@skillpath.id` | `MahasiswaSkillPath2026!` |
| Mahasiswa (UGM) | `sari.dkv@skillpath.id` | `MahasiswaSkillPath2026!` |
| Mahasiswa (UNAIR) | `budi.bisnis@skillpath.id` | `MahasiswaSkillPath2026!` |
