import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Clock, ListChecks } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MENTOR_MENU } from '../../config/menus';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

export default function MentorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/mentor/dashboard').then((res) => setData(res.data.data));
  }, []);

  const stats = data?.stats || {
    menunggu_penilaian: 0,
    total_dinilai: 0,
    rata_rata_skor_diberikan: 0,
    jumlah_kriteria_aktif: 0,
  };

  return (
    <DashboardLayout menuItems={MENTOR_MENU} roleLabel="Portal Mentor">
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-blue-900 to-indigo-800 text-white p-6 sm:p-8 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              {user?.mentor?.keahlian_utama || 'Mentor SkillPath'} &bull; {user?.mentor?.instansi || 'Mitra Akademik'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Selamat datang, {user?.nama_lengkap}
            </h1>
            <p className="text-sm text-blue-100 mt-1.5">
              Tinjau karya portofolio mahasiswa, berikan penilaian berbasis kriteria, dan bantu percepat pengembangan skill mereka.
            </p>
          </div>
          <Link
            to="/mentor/penilaian"
            className="px-5 py-2.5 rounded-xl bg-white text-navy-900 text-sm font-bold hover:bg-blue-50 shrink-0"
          >
            Buka Antrean Portofolio
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Menunggu Penilaian', value: stats.menunggu_penilaian, icon: Clock, color: 'bg-amber-50 text-amber-700' },
            { label: 'Sudah Dinilai Anda', value: stats.total_dinilai, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Rata-rata Skor Anda', value: stats.rata_rata_skor_diberikan, icon: Award, color: 'bg-blue-50 text-blue-700' },
            { label: 'Kriteria Penilaian', value: stats.jumlah_kriteria_aktif, icon: ListChecks, color: 'bg-purple-50 text-purple-700' },
          ].map((k) => (
            <div key={k.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.color}`}>
                  <k.icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-3">{k.value}</p>
            </div>
          ))}
        </div>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900">Kriteria Penilaian Portofolio Aktif</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {(data?.kriteria || []).map((kr) => (
              <div key={kr.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-navy-900">{kr.nama_kriteria}</p>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    Bobot {Number(kr.bobot_persen)}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{kr.deskripsi}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
