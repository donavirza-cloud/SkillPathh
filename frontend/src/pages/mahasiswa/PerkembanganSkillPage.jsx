import { useEffect, useState } from 'react';
import { Award, TrendingUp } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { CompetencyBadge } from '../../components/StatusBadge';

export default function PerkembanganSkillPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/mahasiswa/perkembangan')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const chartData = (data?.riwayat_perubahan || []).map((r) => ({
    waktu: new Date(r.dicatat_pada).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
    skor: Number(r.skor_akhir),
    skill: r.skill?.nama_skill,
  }));

  const cmp = data?.perbandingan_tes;

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Perkembangan Skill &amp; Analitik</h1>
          <p className="text-sm text-slate-600 mt-1">
            Rincian nilai Tes (40%), Kuis (30%), Portofolio (30%), perbandingan tes awal vs terbaru, serta riwayat peningkatan kemampuan.
          </p>
        </div>

        {/* Initial vs Latest Test Comparison */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-slate-500">Tes Kemampuan Awal</p>
            <p className="text-2xl font-extrabold text-navy-900 mt-1">
              {cmp?.tes_awal ? cmp.tes_awal.skor_total : '-'}
            </p>
            <p className="text-xs text-slate-500 mt-1 truncate">{cmp?.tes_awal?.judul || 'Belum mengikuti tes'}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-slate-500">Tes Kemampuan Terbaru</p>
            <p className="text-2xl font-extrabold text-blue-700 mt-1">
              {cmp?.tes_terbaru ? cmp.tes_terbaru.skor_total : '-'}
            </p>
            <p className="text-xs text-slate-500 mt-1 truncate">{cmp?.tes_terbaru?.judul || 'Belum mengikuti tes'}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-slate-500">Selisih Perkembangan Tes</p>
            <p className={`text-2xl font-extrabold mt-1 ${(cmp?.selisih_skor || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {(cmp?.selisih_skor || 0) > 0 ? `+${cmp.selisih_skor}` : cmp?.selisih_skor ?? 0}
            </p>
            <p className="text-xs text-slate-500 mt-1">Total tes diikuti: {cmp?.total_tes_diikuti || 0}</p>
          </div>
        </div>

        {/* Chart */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Tren Perubahan Skor Kompetensi
          </h2>
          {chartData.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="waktu" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="skor" name="Skor Akhir" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Belum ada riwayat perubahan kemampuan.</p>
          )}
        </div>

        {/* Competency Breakdown Table */}
        <div className="card-surface p-6 overflow-x-auto">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-purple-600" />
            Rekap Skor Kompetensi per Skill
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Memuat data...</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Skill</th>
                  <th className="py-3 px-3">Tes (40%)</th>
                  <th className="py-3 px-3">Kuis (30%)</th>
                  <th className="py-3 px-3">Portofolio (30%)</th>
                  <th className="py-3 px-3">Skor Akhir</th>
                  <th className="py-3 px-3">Target</th>
                  <th className="py-3 px-3">Gap</th>
                  <th className="py-3 pl-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.kompetensi || []).map((k) => (
                  <tr key={k.id}>
                    <td className="py-3 pr-4 font-bold text-navy-900">{k.skill?.nama_skill}</td>
                    <td className="py-3 px-3">{k.skor_tes !== null ? Number(k.skor_tes) : '-'}</td>
                    <td className="py-3 px-3">{k.skor_kuis !== null ? Number(k.skor_kuis) : '-'}</td>
                    <td className="py-3 px-3">{k.skor_portofolio_gabungan !== null ? Number(k.skor_portofolio_gabungan) : '-'}</td>
                    <td className="py-3 px-3 font-extrabold text-blue-700">{Number(k.skor_akhir)}</td>
                    <td className="py-3 px-3">{Number(k.target_skor)}</td>
                    <td className={`py-3 px-3 font-bold ${Number(k.gap_skor) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {Number(k.gap_skor)}
                    </td>
                    <td className="py-3 pl-3"><CompetencyBadge status={k.status_kompetensi} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
