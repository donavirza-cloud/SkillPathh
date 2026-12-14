import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Save, Target, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { CompetencyBadge } from '../../components/StatusBadge';

export default function TargetKompetensiPage() {
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const loadTargets = () => {
    setLoading(true);
    api
      .get('/mahasiswa/targets')
      .then((res) => setTargets(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTargets();
  }, []);

  const handleUpdate = async (item) => {
    try {
      await api.put(`/mahasiswa/targets/${item.id}`, {
        target_skor: Number(item.target_skor),
        prioritas: item.prioritas,
        status: item.status,
      });
      setFeedback({ type: 'success', text: `Target "${item.skill?.nama_skill}" diperbarui & jalur belajar disesuaikan.` });
      loadTargets();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal memperbarui target.' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/mahasiswa/targets/${id}`);
      setFeedback({ type: 'success', text: 'Target kompetensi dihapus.' });
      loadTargets();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus target.' });
    }
  };

  const updateLocal = (id, field, value) => {
    setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Target Kompetensi</h1>
            <p className="text-sm text-slate-600 mt-1">
              Kelola beberapa target skill sekaligus, sesuaikan target skor, dan pantau kesenjangan (gap) kompetensi Anda.
            </p>
          </div>
          <Link
            to="/mahasiswa/eksplorasi"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Tambah Skill Baru
          </Link>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">Memuat target kompetensi...</div>
        ) : targets.length === 0 ? (
          <div className="card-surface p-10 text-center space-y-3">
            <Target className="w-10 h-10 text-blue-600 mx-auto" />
            <p className="font-bold text-navy-900">Belum ada target kompetensi</p>
            <p className="text-sm text-slate-500">Pilih skill dari halaman Eksplorasi Skill untuk memulai jalur belajar adaptif.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {targets.map((t) => (
              <div key={t.id} className="card-surface p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-purple-700">{t.skill?.kategori?.nama_kategori}</span>
                    <h2 className="text-lg font-bold text-navy-900">{t.skill?.nama_skill}</h2>
                  </div>
                  <CompetencyBadge status={t.status_kompetensi} />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 p-3 rounded-xl">
                  <div>
                    <p className="text-[11px] text-slate-500">Skor Saat Ini</p>
                    <p className="text-lg font-extrabold text-navy-900">{t.skor_saat_ini}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Target</p>
                    <p className="text-lg font-extrabold text-blue-700">{Number(t.target_skor)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Gap</p>
                    <p className={`text-lg font-extrabold ${t.gap_skor > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {t.gap_skor}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Target Skor</label>
                    <input
                      type="number"
                      min="10"
                      max="100"
                      value={t.target_skor}
                      onChange={(e) => updateLocal(t.id, 'target_skor', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Prioritas</label>
                    <select
                      value={t.prioritas}
                      onChange={(e) => updateLocal(t.id, 'prioritas', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="tinggi">Tinggi</option>
                      <option value="sedang">Sedang</option>
                      <option value="rendah">Rendah</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
                    <select
                      value={t.status}
                      onChange={(e) => updateLocal(t.id, 'status', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="aktif">Aktif</option>
                      <option value="tercapai">Tercapai</option>
                      <option value="ditunda">Ditunda</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                  <button
                    onClick={() => handleUpdate(t)}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
