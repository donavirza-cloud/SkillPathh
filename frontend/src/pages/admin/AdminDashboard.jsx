import { useEffect, useState } from 'react';
import { BookOpen, ClipboardCheck, Compass, FolderGit2, Layers, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import { ADMIN_MENU } from '../../config/menus';
import api from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data.data));
  }, []);

  const stats = data?.stats || {};

  return (
    <DashboardLayout menuItems={ADMIN_MENU} roleLabel="Administrator SkillPath">
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-indigo-900 text-white p-6 sm:p-8 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-300">Pusat Kendali Platform</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Dashboard Analitik &amp; Master Data</h1>
          <p className="text-sm text-slate-200 mt-1.5">
            Pantau statistik penggunaan SkillPath dan kelola seluruh data master perguruan tinggi, kompetensi, materi, tes, serta SkillBot.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Mahasiswa', val: stats.total_mahasiswa ?? 0, icon: Users },
            { label: 'Portofolio', val: stats.total_portofolio ?? 0, icon: FolderGit2 },
            { label: 'Kategori', val: stats.total_kategori ?? 0, icon: Layers },
            { label: 'Skill', val: stats.total_skill ?? 0, icon: Compass },
            { label: 'Materi', val: stats.total_materi ?? 0, icon: BookOpen },
            { label: 'Tes & Kuis', val: (stats.total_tes ?? 0) + (stats.total_kuis ?? 0), icon: ClipboardCheck },
          ].map((k) => (
            <div key={k.label} className="card-surface p-4">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">{k.label}</span>
                <k.icon className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-extrabold text-navy-900 mt-2">{k.val}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card-surface p-6">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 mb-4">
              <FolderGit2 className="w-5 h-5 text-blue-600" />
              Statistik Penggunaan Modul Platform
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.grafik_penggunaan || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="modul" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="jumlah" name="Total Aktivitas/Item" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-surface p-6">
            <h2 className="text-base font-bold text-navy-900 mb-4">Distribusi Skill per Kategori</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.distribusi_kategori || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="nama" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="jumlah_skill" name="Jumlah Skill" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
