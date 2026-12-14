import { useEffect, useState } from 'react';
import { Award, ExternalLink, FileText, Send } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MENTOR_MENU } from '../../config/menus';
import api from '../../services/api';
import { PortfolioStatusBadge } from '../../components/StatusBadge';

export default function MentorPenilaianPage() {
  const [portfolios, setPortfolios] = useState([]);
  const [kriteria, setKriteria] = useState([]);
  const [statusFilter, setStatusFilter] = useState('semua');
  const [selected, setSelected] = useState(null);
  const [scores, setScores] = useState({});
  const [komentar, setKomentar] = useState('');
  const [saran, setSaran] = useState('');
  const [reviewStatus, setReviewStatus] = useState('selesai');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    api.get('/mentor/portofolio', { params: { status: statusFilter } }).then((res) => setPortfolios(res.data.data || []));
    api.get('/mentor/dashboard').then((res) => setKriteria(res.data.data?.kriteria || []));
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const openModal = (p) => {
    setSelected(p);
    const existing = p.penilaianList?.[0];
    const initialScores = {};
    kriteria.forEach((k) => {
      const found = existing?.detailList?.find((d) => d.kriteria_id === k.id);
      initialScores[k.id] = found ? Number(found.skor) : 80;
    });
    setScores(initialScores);
    setKomentar(existing?.komentar || '');
    setSaran(existing?.saran_perbaikan || '');
    setReviewStatus(existing?.status || 'selesai');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const detail_penilaian = kriteria.map((k) => ({
        kriteria_id: k.id,
        skor: Number(scores[k.id] || 0),
      }));
      const res = await api.post(`/mentor/portofolio/${selected.id}/nilai`, {
        detail_penilaian,
        komentar,
        saran_perbaikan: saran,
        status: reviewStatus,
      });
      setFeedback({ type: 'success', text: res.data.message });
      setSelected(null);
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menyimpan penilaian.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout menuItems={MENTOR_MENU} roleLabel="Portal Mentor">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Penilaian Portofolio Mahasiswa</h1>
            <p className="text-sm text-slate-600 mt-1">Buka file/tautan karya dan berikan skor terstruktur per kriteria.</p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-semibold"
          >
            <option value="semua">Semua Status</option>
            <option value="menunggu">Menunggu Penilaian</option>
            <option value="dinilai_mentor">Sudah Dinilai Mentor</option>
            <option value="revisi">Perlu Revisi</option>
          </select>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        <div className="space-y-4">
          {portfolios.map((p) => (
            <div key={p.id} className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-purple-700">{p.skill?.nama_skill}</span>
                  <PortfolioStatusBadge status={p.status_penilaian} />
                </div>
                <h2 className="text-lg font-bold text-navy-900">{p.judul}</h2>
                <p className="text-xs font-semibold text-slate-600">
                  Mahasiswa: {p.mahasiswa?.user?.nama_lengkap} &bull; {p.mahasiswa?.perguruanTinggi?.nama_pt} ({p.mahasiswa?.program_studi})
                </p>
                <p className="text-sm text-slate-600">{p.deskripsi}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {p.tautan_eksternal && (
                    <a
                      href={p.tautan_eksternal}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-navy-900 hover:bg-blue-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                      Buka Tautan Karya
                    </a>
                  )}
                  {(p.files || []).map((f) => (
                    <a
                      key={f.id}
                      href={f.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {f.nama_file_asli}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">Skor Gabungan</p>
                  <p className="text-xl font-extrabold text-blue-700">{Number(p.skor_akhir || p.skor_sistem || 0)}</p>
                </div>
                <button
                  onClick={() => openModal(p)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800"
                >
                  <Award className="w-4 h-4" />
                  {p.penilaianList?.length > 0 ? 'Perbarui Nilai' : 'Beri Penilaian'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
            <form onSubmit={handleSubmit} className="card-surface max-w-xl w-full p-6 space-y-4 my-8">
              <h2 className="text-lg font-extrabold text-navy-900">Form Penilaian: {selected.judul}</h2>
              <p className="text-xs text-slate-500">
                Oleh {selected.mahasiswa?.user?.nama_lengkap} &bull; Skill: {selected.skill?.nama_skill}
              </p>

              <div className="space-y-3">
                {kriteria.map((k) => (
                  <div key={k.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-navy-900">{k.nama_kriteria}</p>
                      <p className="text-[11px] text-slate-500">Bobot {Number(k.bobot_persen)}% &bull; Maks {Number(k.skor_maksimal)}</p>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max={Number(k.skor_maksimal)}
                      value={scores[k.id] ?? 80}
                      onChange={(e) => setScores((p) => ({ ...p, [k.id]: e.target.value }))}
                      className="w-24 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-bold text-right"
                      required
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status Hasil</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="selesai">Selesai Dinilai</option>
                  <option value="revisi">Minta Revisi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Komentar Mentor</label>
                <textarea
                  rows={2}
                  value={komentar}
                  onChange={(e) => setKomentar(e.target.value)}
                  placeholder="Apresiasi dan catatan kualitas karya..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Saran Perbaikan</label>
                <textarea
                  rows={2}
                  value={saran}
                  onChange={(e) => setSaran(e.target.value)}
                  placeholder="Rekomendasi peningkatan selanjutnya..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Menyimpan...' : 'Simpan Penilaian'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
