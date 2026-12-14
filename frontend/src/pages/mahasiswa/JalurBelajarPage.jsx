import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, History, RefreshCw, Route } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { CompetencyBadge, DifficultyBadge } from '../../components/StatusBadge';

export default function JalurBelajarPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  const loadJalur = () => {
    setLoading(true);
    api
      .get('/mahasiswa/jalur-belajar')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJalur();
  }, []);

  const handleStatusChange = async (detailId, status_materi) => {
    await api.patch(`/mahasiswa/jalur-belajar/detail/${detailId}/status`, { status_materi });
    loadJalur();
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      await api.post('/mahasiswa/jalur-belajar/regenerate');
      loadJalur();
    } finally {
      setRegenerating(false);
    }
  };

  const aktif = data?.jalur_aktif;

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Jalur Belajar Adaptif</h1>
            <p className="text-sm text-slate-600 mt-1">
              Urutan materi personal yang disusun otomatis dari prasyarat kompetensi, gap terbesar, dan tingkat kesulitan.
            </p>
          </div>
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
            Susun Ulang Jalur
          </button>
        </div>

        {/* Gap summary */}
        {data?.skill_gap?.length > 0 && (
          <div className="card-surface p-5">
            <h2 className="text-sm font-bold text-navy-900 mb-3">Kompetensi dengan Gap yang Diprioritaskan</h2>
            <div className="flex flex-wrap gap-3">
              {data.skill_gap.map((g) => (
                <div key={g.id} className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs">
                  <span className="font-bold text-navy-900">{g.skill?.nama_skill}</span>
                  <span className="text-rose-600 font-bold">Gap {Number(g.gap_skor)}</span>
                  <CompetencyBadge status={g.status_kompetensi} />
                </div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">Menyusun jalur belajar...</div>
        ) : !aktif ? (
          <div className="card-surface p-10 text-center space-y-2">
            <Route className="w-10 h-10 text-blue-600 mx-auto" />
            <p className="font-bold text-navy-900">Belum ada jalur belajar aktif</p>
            <Link to="/mahasiswa/eksplorasi" className="text-sm font-bold text-blue-600 hover:underline">
              Pilih Target Skill di Eksplorasi Skill
            </Link>
          </div>
        ) : (
          <div className="card-surface p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Versi #{aktif.versi}</span>
                <h2 className="text-xl font-extrabold text-navy-900">{aktif.judul}</h2>
                <p className="text-sm text-slate-600 mt-0.5">{aktif.ringkasan}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-slate-500">Progres Jalur</p>
                <p className="text-2xl font-extrabold text-blue-700">{aktif.progress_persen}%</p>
              </div>
            </div>

            <div className="space-y-3">
              {(aktif.detailList || []).length === 0 ? (
                <div className="p-6 rounded-xl bg-emerald-50 text-emerald-800 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Seluruh target kompetensi telah terpenuhi! Tambahkan target baru untuk melanjutkan.
                </div>
              ) : (
                aktif.detailList.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                          {item.urutan}
                        </span>
                        <Link to={`/mahasiswa/materi/${item.materi_id}`} className="font-bold text-navy-900 hover:text-blue-600 hover:underline">
                          {item.materi?.judul}
                        </Link>
                        <DifficultyBadge level={item.tingkat_kesulitan} />
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {item.skill?.nama_skill}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 pl-8">{item.alasan_rekomendasi}</p>
                    </div>

                    <select
                      value={item.status_materi}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50 shrink-0"
                    >
                      <option value="belum_mulai">Belum Mulai</option>
                      <option value="sedang_dipelajari">Sedang Dipelajari</option>
                      <option value="selesai">Selesai</option>
                      <option value="dilewati">Dilewati</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* History */}
        {data?.riwayat_jalur?.length > 0 && (
          <div className="card-surface p-6 space-y-3">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
              <History className="w-4 h-4 text-purple-600" />
              Riwayat Pembaruan Jalur Belajar
            </h2>
            <div className="space-y-2">
              {data.riwayat_jalur.map((rj) => (
                <div key={rj.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-bold text-navy-900">Versi #{rj.versi}</span> &mdash; {rj.alasan_pembaruan}
                  </div>
                  <span className="text-slate-500">{new Date(rj.dibuat_pada).toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
