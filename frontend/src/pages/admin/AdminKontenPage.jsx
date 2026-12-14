import { useEffect, useState } from 'react';
import { BookOpen, ClipboardCheck, HelpCircle, Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { ADMIN_MENU } from '../../config/menus';
import api from '../../services/api';
import { DifficultyBadge } from '../../components/StatusBadge';

export default function AdminKontenPage() {
  const [kategori, setKategori] = useState([]);
  const [skills, setSkills] = useState([]);
  const [materiList, setMateriList] = useState([]);
  const [tesList, setTesList] = useState([]);
  const [kuisList, setKuisList] = useState([]);
  const [tab, setTab] = useState('materi');
  const [feedback, setFeedback] = useState(null);

  const [mForm, setMForm] = useState({ kategori_id: '', skill_id: '', judul: '', deskripsi: '', konten: '', tipe_materi: 'artikel', tingkat_kesulitan: 'dasar', url_sumber: '' });
  const [tForm, setTForm] = useState({ kategori_id: '', skill_id: '', judul: '', deskripsi: '', tingkat: 'campuran', durasi_menit: 20 });
  const [soalTesForm, setSoalTesForm] = useState({ tes_id: '', skill_id: '', pertanyaan: '', a: '', b: '', c: '', d: '', benar: 'A' });
  const [kForm, setKForm] = useState({ materi_id: '', skill_id: '', judul: '', deskripsi: '', tingkat_kesulitan: 'dasar' });
  const [soalKuisForm, setSoalKuisForm] = useState({ kuis_id: '', pertanyaan: '', a: '', b: '', c: '', d: '', benar: 'A' });

  const loadAll = () => {
    api.get('/admin/kategori').then((r) => {
      const l = r.data.data || [];
      setKategori(l);
      if (l[0]) {
        setMForm((p) => ({ ...p, kategori_id: p.kategori_id || String(l[0].id) }));
        setTForm((p) => ({ ...p, kategori_id: p.kategori_id || String(l[0].id) }));
      }
    });
    api.get('/admin/skills').then((r) => {
      const l = r.data.data || [];
      setSkills(l);
      if (l[0]) {
        setMForm((p) => ({ ...p, skill_id: p.skill_id || String(l[0].id) }));
        setTForm((p) => ({ ...p, skill_id: p.skill_id || String(l[0].id) }));
        setSoalTesForm((p) => ({ ...p, skill_id: p.skill_id || String(l[0].id) }));
        setKForm((p) => ({ ...p, skill_id: p.skill_id || String(l[0].id) }));
      }
    });
    api.get('/admin/materi').then((r) => {
      const l = r.data.data || [];
      setMateriList(l);
      if (l[0]) setKForm((p) => ({ ...p, materi_id: p.materi_id || String(l[0].id) }));
    });
    api.get('/admin/tes').then((r) => {
      const l = r.data.data || [];
      setTesList(l);
      if (l[0]) setSoalTesForm((p) => ({ ...p, tes_id: p.tes_id || String(l[0].id) }));
    });
    api.get('/admin/kuis').then((r) => {
      const l = r.data.data || [];
      setKuisList(l);
      if (l[0]) setSoalKuisForm((p) => ({ ...p, kuis_id: p.kuis_id || String(l[0].id) }));
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addMateri = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/materi', {
        ...mForm,
        skill_ids: mForm.skill_id ? [Number(mForm.skill_id)] : [],
      });
      setFeedback({ type: 'success', text: res.data.message });
      setMForm((p) => ({ ...p, judul: '', deskripsi: '', konten: '', url_sumber: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah materi.' });
    }
  };

  const addTes = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/tes', tForm);
      setFeedback({ type: 'success', text: res.data.message });
      setTForm((p) => ({ ...p, judul: '', deskripsi: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah tes.' });
    }
  };

  const addSoalTes = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/admin/tes/${soalTesForm.tes_id}/soal`, {
        skill_id: Number(soalTesForm.skill_id),
        pertanyaan: soalTesForm.pertanyaan,
        opsi: ['A', 'B', 'C', 'D'].map((lbl) => ({
          label: lbl,
          teks_opsi: soalTesForm[lbl.toLowerCase()],
          is_benar: soalTesForm.benar === lbl,
        })),
      });
      setFeedback({ type: 'success', text: res.data.message });
      setSoalTesForm((p) => ({ ...p, pertanyaan: '', a: '', b: '', c: '', d: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah soal tes.' });
    }
  };

  const addKuis = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/kuis', kForm);
      setFeedback({ type: 'success', text: res.data.message });
      setKForm((p) => ({ ...p, judul: '', deskripsi: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah kuis.' });
    }
  };

  const addSoalKuis = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/admin/kuis/${soalKuisForm.kuis_id}/soal`, {
        pertanyaan: soalKuisForm.pertanyaan,
        opsi: ['A', 'B', 'C', 'D'].map((lbl) => ({
          label: lbl,
          teks_opsi: soalKuisForm[lbl.toLowerCase()],
          is_benar: soalKuisForm.benar === lbl,
        })),
      });
      setFeedback({ type: 'success', text: res.data.message });
      setSoalKuisForm((p) => ({ ...p, pertanyaan: '', a: '', b: '', c: '', d: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah soal kuis.' });
    }
  };

  return (
    <DashboardLayout menuItems={ADMIN_MENU} roleLabel="Administrator SkillPath">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Kelola Materi, Tes &amp; Kuis</h1>
          <p className="text-sm text-slate-600 mt-1">Tambahkan bahan ajar serta bank soal evaluasi kompetensi.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: 'materi', label: 'Materi Pembelajaran', icon: BookOpen },
            { key: 'tes', label: 'Tes Kemampuan & Soal', icon: ClipboardCheck },
            { key: 'kuis', label: 'Kuis & Soal', icon: HelpCircle },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold ${
                tab === t.key ? 'bg-navy-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {tab === 'materi' && (
          <div className="space-y-6">
            <form onSubmit={addMateri} className="card-surface p-6 space-y-3">
              <h2 className="font-bold text-navy-900">Tambah Materi Baru</h2>
              <div className="grid sm:grid-cols-4 gap-3">
                <select value={mForm.kategori_id} onChange={(e) => setMForm((p) => ({ ...p, kategori_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
                </select>
                <select value={mForm.skill_id} onChange={(e) => setMForm((p) => ({ ...p, skill_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {skills.map((s) => <option key={s.id} value={s.id}>Skill: {s.nama_skill}</option>)}
                </select>
                <select value={mForm.tipe_materi} onChange={(e) => setMForm((p) => ({ ...p, tipe_materi: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  <option value="artikel">Artikel</option>
                  <option value="video">Video</option>
                  <option value="dokumen">Dokumen</option>
                  <option value="tautan">Tautan</option>
                </select>
                <select value={mForm.tingkat_kesulitan} onChange={(e) => setMForm((p) => ({ ...p, tingkat_kesulitan: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  <option value="dasar">Dasar</option>
                  <option value="menengah">Menengah</option>
                  <option value="lanjut">Lanjut</option>
                </select>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input placeholder="Judul Materi *" value={mForm.judul} onChange={(e) => setMForm((p) => ({ ...p, judul: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
                <input placeholder="URL Sumber (opsional)" value={mForm.url_sumber} onChange={(e) => setMForm((p) => ({ ...p, url_sumber: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <input placeholder="Deskripsi singkat" value={mForm.deskripsi} onChange={(e) => setMForm((p) => ({ ...p, deskripsi: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <textarea rows={2} placeholder="Isi ringkas / konten materi" value={mForm.konten} onChange={(e) => setMForm((p) => ({ ...p, konten: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                <Plus className="w-4 h-4" /> Simpan Materi
              </button>
            </form>

            <div className="card-surface p-6 space-y-3">
              <h2 className="font-bold text-navy-900">Daftar Materi ({materiList.length})</h2>
              {materiList.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-navy-900">{m.judul}</span>
                      <DifficultyBadge level={m.tingkat_kesulitan} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {m.kategori?.nama_kategori} &bull; Skill: {(m.skills || []).map((s) => s.nama_skill).join(', ') || '-'}
                    </p>
                  </div>
                  <button onClick={() => api.delete(`/admin/materi/${m.id}`).then(loadAll)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tes' && (
          <div className="space-y-6">
            <form onSubmit={addTes} className="card-surface p-6 space-y-3">
              <h2 className="font-bold text-navy-900">Buat Tes Kemampuan Baru</h2>
              <div className="grid sm:grid-cols-4 gap-3">
                <input placeholder="Judul Tes *" value={tForm.judul} onChange={(e) => setTForm((p) => ({ ...p, judul: e.target.value }))} className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
                <select value={tForm.kategori_id} onChange={(e) => setTForm((p) => ({ ...p, kategori_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
                </select>
                <select value={tForm.skill_id} onChange={(e) => setTForm((p) => ({ ...p, skill_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {skills.map((s) => <option key={s.id} value={s.id}>Skill: {s.nama_skill}</option>)}
                </select>
              </div>
              <input placeholder="Deskripsi tes" value={tForm.deskripsi} onChange={(e) => setTForm((p) => ({ ...p, deskripsi: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">+ Tambah Tes</button>
            </form>

            <form onSubmit={addSoalTes} className="card-surface p-6 space-y-3">
              <h2 className="font-bold text-navy-900">Tambah Soal ke Tes</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <select value={soalTesForm.tes_id} onChange={(e) => setSoalTesForm((p) => ({ ...p, tes_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {tesList.map((t) => <option key={t.id} value={t.id}>{t.judul}</option>)}
                </select>
                <select value={soalTesForm.skill_id} onChange={(e) => setSoalTesForm((p) => ({ ...p, skill_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {skills.map((s) => <option key={s.id} value={s.id}>Skill Soal: {s.nama_skill}</option>)}
                </select>
              </div>
              <input placeholder="Pertanyaan *" value={soalTesForm.pertanyaan} onChange={(e) => setSoalTesForm((p) => ({ ...p, pertanyaan: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
              <div className="grid sm:grid-cols-2 gap-2">
                {['A', 'B', 'C', 'D'].map((l) => (
                  <input key={l} placeholder={`Opsi ${l} *`} value={soalTesForm[l.toLowerCase()]} onChange={(e) => setSoalTesForm((p) => ({ ...p, [l.toLowerCase()]: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-600">Jawaban Benar:</label>
                <select value={soalTesForm.benar} onChange={(e) => setSoalTesForm((p) => ({ ...p, benar: e.target.value }))} className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white">
                  {['A', 'B', 'C', 'D'].map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <button type="submit" className="ml-auto px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold">+ Tambah Soal Tes</button>
              </div>
            </form>

            <div className="card-surface p-6 space-y-3">
              {tesList.map((t) => (
                <div key={t.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-navy-900">{t.judul}</p>
                    <p className="text-xs text-slate-500">{t.soalList?.length || 0} soal &bull; {t.kategori?.nama_kategori}</p>
                  </div>
                  <button onClick={() => api.delete(`/admin/tes/${t.id}`).then(loadAll)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'kuis' && (
          <div className="space-y-6">
            <form onSubmit={addKuis} className="card-surface p-6 space-y-3">
              <h2 className="font-bold text-navy-900">Buat Kuis Baru</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <input placeholder="Judul Kuis *" value={kForm.judul} onChange={(e) => setKForm((p) => ({ ...p, judul: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
                <select value={kForm.skill_id} onChange={(e) => setKForm((p) => ({ ...p, skill_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {skills.map((s) => <option key={s.id} value={s.id}>Skill: {s.nama_skill}</option>)}
                </select>
                <select value={kForm.materi_id} onChange={(e) => setKForm((p) => ({ ...p, materi_id: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  <option value="">Tanpa Materi</option>
                  {materiList.map((m) => <option key={m.id} value={m.id}>{m.judul}</option>)}
                </select>
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">+ Tambah Kuis</button>
            </form>

            <form onSubmit={addSoalKuis} className="card-surface p-6 space-y-3">
              <h2 className="font-bold text-navy-900">Tambah Soal ke Kuis</h2>
              <select value={soalKuisForm.kuis_id} onChange={(e) => setSoalKuisForm((p) => ({ ...p, kuis_id: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {kuisList.map((k) => <option key={k.id} value={k.id}>{k.judul}</option>)}
              </select>
              <input placeholder="Pertanyaan *" value={soalKuisForm.pertanyaan} onChange={(e) => setSoalKuisForm((p) => ({ ...p, pertanyaan: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
              <div className="grid sm:grid-cols-2 gap-2">
                {['A', 'B', 'C', 'D'].map((l) => (
                  <input key={l} placeholder={`Opsi ${l} *`} value={soalKuisForm[l.toLowerCase()]} onChange={(e) => setSoalKuisForm((p) => ({ ...p, [l.toLowerCase()]: e.target.value }))} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" required />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-600">Benar:</label>
                <select value={soalKuisForm.benar} onChange={(e) => setSoalKuisForm((p) => ({ ...p, benar: e.target.value }))} className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white">
                  {['A', 'B', 'C', 'D'].map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <button type="submit" className="ml-auto px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold">+ Tambah Soal Kuis</button>
              </div>
            </form>

            <div className="card-surface p-6 space-y-3">
              {kuisList.map((k) => (
                <div key={k.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-navy-900">{k.judul}</p>
                    <p className="text-xs text-slate-500">{k.soalList?.length || 0} soal &bull; {k.skill?.nama_skill}</p>
                  </div>
                  <button onClick={() => api.delete(`/admin/kuis/${k.id}`).then(loadAll)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
