import { useEffect, useState } from 'react';
import { Award, Bot, FolderGit2, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { ADMIN_MENU } from '../../config/menus';
import api from '../../services/api';
import { PortfolioStatusBadge } from '../../components/StatusBadge';

export default function AdminSistemPage() {
  const [kriteria, setKriteria] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [scoreEdits, setScoreEdits] = useState({});
  const [faqs, setFaqs] = useState([]);
  const [intents, setIntents] = useState([]);
  const [kForm, setKForm] = useState({ nama_kriteria: '', deskripsi: '', bobot_persen: 25, skor_maksimal: 100 });
  const [faqForm, setFaqForm] = useState({ pertanyaan: '', jawaban: '', kata_kunci: '', kategori: 'umum' });
  const [recalculating, setRecalculating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadAll = () => {
    api.get('/admin/kriteria').then((r) => setKriteria(r.data.data || []));
    api.get('/admin/portofolio').then((r) => {
      const list = r.data.data || [];
      setPortfolios(list);
      const map = {};
      list.forEach((p) => {
        map[p.id] = Number(p.skor_akhir || p.skor_sistem || 0);
      });
      setScoreEdits(map);
    });
    api.get('/admin/chatbot').then((r) => {
      setFaqs(r.data.data?.faqs || []);
      setIntents(r.data.data?.intents || []);
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addKriteria = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/kriteria', kForm);
      setFeedback({ type: 'success', text: res.data.message });
      setKForm({ nama_kriteria: '', deskripsi: '', bobot_persen: 25, skor_maksimal: 100 });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah kriteria.' });
    }
  };

  const handleRecalculateAll = async () => {
    setRecalculating(true);
    setFeedback(null);
    try {
      const res = await api.post('/admin/portofolio/recalculate-all');
      setFeedback({ type: 'success', text: res.data.message });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menghitung ulang portofolio.' });
    } finally {
      setRecalculating(false);
    }
  };

  const handleSavePortfolioScore = async (portoId) => {
    setFeedback(null);
    try {
      const res = await api.put(`/admin/portofolio/${portoId}/skor`, {
        skor_sistem: Number(scoreEdits[portoId] || 0),
        status_penilaian: 'dinilai_sistem',
      });
      setFeedback({ type: 'success', text: res.data.message });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal memperbarui skor portofolio.' });
    }
  };

  const addFaq = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/chatbot/faq', faqForm);
      setFeedback({ type: 'success', text: res.data.message });
      setFaqForm({ pertanyaan: '', jawaban: '', kata_kunci: '', kategori: 'umum' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah FAQ.' });
    }
  };

  return (
    <DashboardLayout menuItems={ADMIN_MENU} roleLabel="Administrator SkillPath">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Penilaian Otomatis, Kriteria &amp; SkillBot</h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola rubrik penilaian portofolio otomatis, validasi portofolio mahasiswa, serta FAQ dan intent SkillBot.
          </p>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {/* Penilaian Portofolio Otomatis oleh Admin */}
        <div className="card-surface p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-blue-600" /> Pengelolaan Penilaian Portofolio Otomatis
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sistem menilai portofolio secara otomatis saat diunggah; Admin dapat menghitung ulang seluruh portofolio atau menyesuaikan skor.
              </p>
            </div>
            <button
              onClick={handleRecalculateAll}
              disabled={recalculating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 disabled:opacity-50 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${recalculating ? 'animate-spin' : ''}`} />
              {recalculating ? 'Menghitung...' : 'Hitung Ulang Semua Otomatis'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-3">Judul Portofolio</th>
                  <th className="py-2 px-3">Mahasiswa</th>
                  <th className="py-2 px-3">Skill</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Skor</th>
                  <th className="py-2 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {portfolios.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 font-bold text-navy-900">{p.judul}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">
                      {p.mahasiswa?.user?.nama_lengkap} ({p.mahasiswa?.perguruanTinggi?.singkatan})
                    </td>
                    <td className="py-2.5 px-3 text-xs font-semibold text-purple-700">{p.skill?.nama_skill}</td>
                    <td className="py-2.5 px-3"><PortfolioStatusBadge status={p.status_penilaian} /></td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={scoreEdits[p.id] ?? 0}
                        onChange={(e) => setScoreEdits((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        onClick={() => handleSavePortfolioScore(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                      >
                        <Save className="w-3.5 h-3.5" /> Simpan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kriteria */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" /> Kriteria &amp; Bobot Penilaian Portofolio
          </h2>
          <form onSubmit={addKriteria} className="grid sm:grid-cols-4 gap-3">
            <input placeholder="Nama Kriteria *" value={kForm.nama_kriteria} onChange={(e) => setKForm((p) => ({ ...p, nama_kriteria: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
            <input placeholder="Deskripsi" value={kForm.deskripsi} onChange={(e) => setKForm((p) => ({ ...p, deskripsi: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input type="number" placeholder="Bobot %" value={kForm.bobot_persen} onChange={(e) => setKForm((p) => ({ ...p, bobot_persen: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
              <Plus className="w-4 h-4" /> Tambah Kriteria
            </button>
          </form>

          <div className="grid sm:grid-cols-2 gap-3">
            {kriteria.map((kr) => (
              <div key={kr.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-navy-900">{kr.nama_kriteria} ({Number(kr.bobot_persen)}%)</p>
                  <p className="text-xs text-slate-500 mt-0.5">{kr.deskripsi}</p>
                </div>
                <button onClick={() => api.delete(`/admin/kriteria/${kr.id}`).then(loadAll)} className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Chatbot FAQ & Intents */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" /> FAQ &amp; Intent SkillBot
          </h2>
          <form onSubmit={addFaq} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="grid sm:grid-cols-3 gap-3">
              <input placeholder="Pertanyaan FAQ *" value={faqForm.pertanyaan} onChange={(e) => setFaqForm((p) => ({ ...p, pertanyaan: e.target.value }))} className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white" required />
              <input placeholder="Kata kunci (spasi)" value={faqForm.kata_kunci} onChange={(e) => setFaqForm((p) => ({ ...p, kata_kunci: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white" />
            </div>
            <textarea rows={2} placeholder="Jawaban FAQ *" value={faqForm.jawaban} onChange={(e) => setFaqForm((p) => ({ ...p, jawaban: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white" required />
            <button type="submit" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold">+ Tambah FAQ SkillBot</button>
          </form>

          <div className="space-y-2.5">
            {faqs.map((fq) => (
              <div key={fq.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-navy-900">{fq.pertanyaan}</p>
                  <p className="text-xs text-slate-600 mt-1">{fq.jawaban}</p>
                </div>
                <button onClick={() => api.delete(`/admin/chatbot/faq/${fq.id}`).then(loadAll)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200">
            <h3 className="text-sm font-bold text-navy-900 mb-2">Intent Terdaftar ({intents.length})</h3>
            <div className="flex flex-wrap gap-2">
              {intents.map((it) => (
                <span key={it.id} className="text-xs px-3 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200 font-semibold">
                  {it.nama_intent} &rarr; {it.handler_key}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
