import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Compass, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function RoleDashboardPlaceholder({ expectedRole, title, subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [rbacStatus, setRbacStatus] = useState(null);

  useEffect(() => {
    api
      .get(`/${expectedRole}/access-check`)
      .then((res) => setRbacStatus(res.data))
      .catch(() => setRbacStatus({ success: false, message: 'Verifikasi akses gagal' }));
  }, [expectedRole]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-800 via-blue-600 to-purple-600 flex items-center justify-center text-white">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-navy-900">SkillPath</span>
            <span className="ml-2 text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
              {user?.role}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="card-surface p-8 bg-gradient-to-r from-navy-900 to-blue-800 text-white border-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">{subtitle}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Halo, {user?.nama_lengkap}
          </h1>
          <p className="text-sm text-blue-100 mt-2">{title}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-surface p-6 space-y-3">
            <div className="flex items-center gap-2 text-navy-900 font-bold">
              <UserCheck className="w-5 h-5 text-blue-600" />
              Informasi Akun &amp; Profil Terhubung
            </div>
            <div className="text-sm text-slate-600 space-y-1.5">
              <p><span className="font-semibold text-slate-800">Email:</span> {user?.email}</p>
              <p><span className="font-semibold text-slate-800">Role:</span> {user?.role}</p>
              {user?.mahasiswa && (
                <>
                  <p><span className="font-semibold text-slate-800">Perguruan Tinggi:</span> {user.mahasiswa.perguruanTinggi?.nama_pt}</p>
                  <p><span className="font-semibold text-slate-800">NIM:</span> {user.mahasiswa.nim}</p>
                  <p><span className="font-semibold text-slate-800">Program Studi:</span> {user.mahasiswa.program_studi} (Semester {user.mahasiswa.semester})</p>
                </>
              )}
              {user?.mentor && (
                <>
                  <p><span className="font-semibold text-slate-800">Keahlian Utama:</span> {user.mentor.keahlian_utama}</p>
                  <p><span className="font-semibold text-slate-800">Instansi:</span> {user.mentor.instansi || '-'}</p>
                </>
              )}
            </div>
          </div>

          <div className="card-surface p-6 space-y-3">
            <div className="flex items-center gap-2 text-navy-900 font-bold">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
              Status Verifikasi RBAC Tahap 1
            </div>
            {rbacStatus ? (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{rbacStatus.message}</span>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Memverifikasi hak akses endpoint...</p>
            )}
            <p className="text-xs text-slate-500 leading-relaxed">
              Fondasi database MySQL (32 tabel), migrasi, seeder, autentikasi JWT, dan pembatasan akses role telah aktif. Modul halaman lanjutan akan ditambahkan pada Tahap 2–5.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
