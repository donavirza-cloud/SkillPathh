import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  FolderGit2,
  Route,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { CompetencyBadge, DifficultyBadge } from '../../components/StatusBadge';

export default function MahasiswaDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/mahasiswa/dashboard-summary')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {
    total_skill_dipelajari: 0,
    rata_rata_skor: 0,
    materi_selesai: 0,
    total_portofolio: 0,
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-blue-700 text-white p-6 sm:p-8 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              {user?.mahasiswa?.perguruanTinggi?.nama_pt || 'Mahasiswa SkillPath'} &bull;{' '}
              {user?.mahasiswa?.program_studi} (Semester {user?.mahasiswa?.semester})
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Halo, {user?.nama_lengkap}!
            </h1>
            <p className="text-sm text-blue-100 mt-1.5 max-w-xl">
              Pantau skor kompetensi, identifikasi kesenjangan kemampuan, dan ikuti jalur belajar adaptif Anda.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/mahasiswa/tes"
              className="px-4 py-2.5 rounded-xl bg-white text-navy-900 text-sm font-bold hover:bg-blue-50 transition-colors"
            >
              Ikuti Tes Kemampuan
            </Link>
            <Link
              to="/mahasiswa/skillbot"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-500/30 border border-purple-300/30 text-white text-sm font-semibold hover:bg-purple-500/40 transition-colors"
            >
              <Bot className="w-4 h-4" />
              Tanya SkillBot
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Skill Dipelajari', value: stats.total_skill_dipelajari, icon: Target, color: 'bg-blue-50 text-blue-700' },
            { label: 'Rata-rata Skor', value: stats.rata_rata_skor, icon: Award, color: 'bg-purple-50 text-purple-700' },
            { label: 'Materi Selesai', value: stats.materi_selesai, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Total Portofolio', value: stats.total_portofolio, icon: FolderGit2, color: 'bg-amber-50 text-amber-700' },
          ].map((kpi) => (
            <div key={kpi.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.color}`}>
                  <kpi.icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-3">
                {loading ? '...' : kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Chart + Skills to improve */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 card-surface p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Grafik Kompetensi vs Target
                </h2>
                <p className="text-xs text-slate-500">Perbandingan skor saat ini dengan target masing-masing skill</p>
              </div>
              <Link to="/mahasiswa/perkembangan" className="text-xs font-bold text-blue-600 hover:underline">
                Detail &rarr;
              </Link>
            </div>

            {data?.grafik_kompetensi?.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.grafik_kompetensi} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="skill" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="skor" name="Skor Saat Ini" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="target" name="Target" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center text-sm text-slate-500 bg-slate-50 rounded-xl p-6">
                <p>Belum ada data kompetensi terukur.</p>
                <Link to="/mahasiswa/eksplorasi" className="mt-2 text-blue-600 font-semibold hover:underline">
                  Pilih Target Skill &amp; Mulai Tes
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 card-surface p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-navy-900">Skill Perlu Ditingkatkan</h2>
              <Link to="/mahasiswa/target" className="text-xs font-bold text-blue-600 hover:underline">
                Kelola Target
              </Link>
            </div>

            <div className="space-y-3 flex-1">
              {(data?.skill_perlu_ditingkatkan || []).length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
                  Semua skill terpantau sudah memenuhi target!
                </div>
              ) : (
                data.skill_perlu_ditingkatkan.map((sk) => (
                  <div key={sk.skill_id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-navy-900">{sk.nama_skill}</p>
                      <CompetencyBadge status={sk.status_kompetensi} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 mt-2">
                      <span>Skor: <strong>{sk.skor_akhir}</strong> / Target: <strong>{sk.target_skor}</strong></span>
                      <span className="font-bold text-rose-600">Gap: {sk.gap_skor}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-600 to-purple-600 h-1.5 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(4, (sk.skor_akhir / (sk.target_skor || 100)) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Learning Path & Recommended Materials */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card-surface p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                <Route className="w-5 h-5 text-purple-600" />
                Jalur Belajar Berjalan
              </h2>
              <Link to="/mahasiswa/jalur-belajar" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
                Buka Jalur <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data?.jalur_belajar_aktif ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
                  <p className="text-sm font-bold text-navy-900">{data.jalur_belajar_aktif.judul}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{data.jalur_belajar_aktif.ringkasan}</p>
                  <p className="text-xs font-semibold text-blue-700 mt-2">
                    Progres: {data.jalur_belajar_aktif.selesai_item} / {data.jalur_belajar_aktif.total_item} materi selesai
                  </p>
                </div>
                {data.jalur_belajar_aktif.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 text-sm">
                    <div className="min-w-0 pr-3">
                      <p className="font-semibold text-navy-900 truncate">
                        {item.urutan}. {item.materi?.judul}
                      </p>
                      <p className="text-xs text-slate-500">{item.skill?.nama_skill}</p>
                    </div>
                    <DifficultyBadge level={item.tingkat_kesulitan} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Tambahkan target skill agar sistem membentuk jalur belajar personal.</p>
            )}
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Rekomendasi Materi Terbaru
              </h2>
              <Link to="/mahasiswa/materi" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
                Learning Center <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {(data?.rekomendasi_materi || []).length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada rekomendasi materi aktif. Jelajahi Learning Center untuk melihat semua materi.</p>
              ) : (
                data.rekomendasi_materi.map((rec) => (
                  <Link
                    key={rec.id}
                    to={`/mahasiswa/materi/${rec.materi_id}`}
                    className="block p-3.5 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-navy-900">{rec.materi?.judul}</p>
                      <DifficultyBadge level={rec.tingkat_kesulitan} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{rec.alasan_rekomendasi}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
