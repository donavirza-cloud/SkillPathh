import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import RegisterPage from './pages/RegisterPage';

import MahasiswaDashboard from './pages/mahasiswa/MahasiswaDashboard';
import EksplorasiSkillPage from './pages/mahasiswa/EksplorasiSkillPage';
import TargetKompetensiPage from './pages/mahasiswa/TargetKompetensiPage';
import TesKemampuanPage from './pages/mahasiswa/TesKemampuanPage';
import MateriPembelajaranPage from './pages/mahasiswa/MateriPembelajaranPage';
import KuisPage from './pages/mahasiswa/KuisPage';
import PortofolioPage from './pages/mahasiswa/PortofolioPage';
import JalurBelajarPage from './pages/mahasiswa/JalurBelajarPage';
import PerkembanganSkillPage from './pages/mahasiswa/PerkembanganSkillPage';
import SkillBotPage from './pages/mahasiswa/SkillBotPage';
import ProfilSayaPage from './pages/mahasiswa/ProfilSayaPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMasterPage from './pages/admin/AdminMasterPage';
import AdminKompetensiPage from './pages/admin/AdminKompetensiPage';
import AdminKontenPage from './pages/admin/AdminKontenPage';
import AdminSistemPage from './pages/admin/AdminSistemPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Mahasiswa Routes */}
          <Route element={<ProtectedRoute allowedRoles={['mahasiswa']} />}>
            <Route path="/mahasiswa/dashboard" element={<MahasiswaDashboard />} />
            <Route path="/mahasiswa/eksplorasi" element={<EksplorasiSkillPage />} />
            <Route path="/mahasiswa/target" element={<TargetKompetensiPage />} />
            <Route path="/mahasiswa/tes" element={<TesKemampuanPage />} />
            <Route path="/mahasiswa/materi" element={<MateriPembelajaranPage />} />
            <Route path="/mahasiswa/materi/:id" element={<MateriPembelajaranPage />} />
            <Route path="/mahasiswa/kuis" element={<KuisPage />} />
            <Route path="/mahasiswa/portofolio" element={<PortofolioPage />} />
            <Route path="/mahasiswa/jalur-belajar" element={<JalurBelajarPage />} />
            <Route path="/mahasiswa/perkembangan" element={<PerkembanganSkillPage />} />
            <Route path="/mahasiswa/skillbot" element={<SkillBotPage />} />
            <Route path="/mahasiswa/profil" element={<ProfilSayaPage />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/master" element={<AdminMasterPage />} />
            <Route path="/admin/kompetensi" element={<AdminKompetensiPage />} />
            <Route path="/admin/konten" element={<AdminKontenPage />} />
            <Route path="/admin/sistem" element={<AdminSistemPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
