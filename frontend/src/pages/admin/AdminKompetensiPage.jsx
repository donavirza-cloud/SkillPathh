import { useEffect, useState } from 'react';
import { Compass, Layers, Link2, Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { ADMIN_MENU } from '../../config/menus';
import api from '../../services/api';
import { DifficultyBadge } from '../../components/StatusBadge';

export default function AdminKompetensiPage() {
  const [kategori, setKategori] = useState([]);
  const [skills, setSkills] = useState([]);
  const [katForm, setKatForm] = useState({ nama_kategori: '', deskripsi: '', urutan: 1 });
  const [skillForm, setSkillForm] = useState({ kategori_id: '', nama_skill: '', deskripsi: '', tingkat_dasar: 'dasar', target_skor_sistem: 75 });
  const [prasForm, setPrasForm] = useState({ skill_id: '', prasyarat_skill_id: '', skor_minimum: 60 });
  const [feedback, setFeedback] = useState(null);

  const loadAll = () => {
    api.get('/admin/kategori').then((res) => {
      const list = res.data.data || [];
      setKategori(list);
      if (list.length > 0 && !skillForm.kategori_id) {
        setSkillForm((p) => ({ ...p, kategori_id: String(list[0].id) }));
      }
    });
    api.get('/admin/skills').then((res) => {
      const list = res.data.data || [];
      setSkills(list);
      if (list.length >= 2 && !prasForm.skill_id) {
        setPrasForm((p) => ({ ...p, skill_id: String(list[0].id), prasyarat_skill_id: String(list[1].id) }));
      }
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addKategori = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/kategori', katForm);
      setFeedback({ type: 'success', text: res.data.message });
      setKatForm({ nama_kategori: '', deskripsi: '', urutan: kategori.length + 1 });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah kategori.' });
    }
  };

  const addSkill = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/skills', skillForm);
      setFeedback({ type: 'success', text: res.data.message });
      setSkillForm((p) => ({ ...p, nama_skill: '', deskripsi: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah skill.' });
    }
  };

  const addPrasyarat = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/prasyarat', prasForm);
      setFeedback({ type: 'success', text: res.data.message });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah prasyarat.' });
    }
  };

  const deleteKategori = async (id) => {
    try {
      await api.delete(`/admin/kategori/${id}`);
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Kategori masih memiliki skill.' });
    }
  };

  const deleteSkill = async (id) => {
    try {
      await api.delete(`/admin/skills/${id}`);
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Skill masih dipakai oleh data lain.' });
    }
  };

  const deletePrasyarat = async (id) => {
    await api.delete(`/admin/prasyarat/${id}`);
    loadAll();
  };

  return (
    <DashboardLayout menuItems={ADMIN_MENU} roleLabel="Administrator SkillPath">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Kategori, Skill &amp; Prasyarat Kompetensi</h1>
          <p className="text-sm text-slate-600 mt-1">Tambah, ubah, atau hapus bidang keahlian, kompetensi, dan relasi prasyaratnya.</p>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {/* Kategori */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" /> Kategori Bidang Keahlian
          </h2>
          <form onSubmit={addKategori} className="grid sm:grid-cols-4 gap-3">
            <input
              placeholder="Nama Kategori *"
              value={katForm.nama_kategori}
              onChange={(e) => setKatForm((p) => ({ ...p, nama_kategori: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
              required
            />
            <input
              placeholder="Deskripsi singkat"
              value={katForm.deskripsi}
              onChange={(e) => setKatForm((p) => ({ ...p, deskripsi: e.target.value }))}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Tambah Kategori
            </button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {kategori.map((k) => (
              <div key={k.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-navy-900">{k.nama_kategori}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{k.skills?.length || 0} skill</p>
                </div>
                <button onClick={() => deleteKategori(k.id)} className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Skill */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-purple-600" /> Daftar Kompetensi (Skill)
          </h2>
          <form onSubmit={addSkill} className="grid sm:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <select
              value={skillForm.kategori_id}
              onChange={(e) => setSkillForm((p) => ({ ...p, kategori_id: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              required
            >
              {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
            </select>
            <input
              placeholder="Nama Skill *"
              value={skillForm.nama_skill}
              onChange={(e) => setSkillForm((p) => ({ ...p, nama_skill: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              required
            />
            <select
              value={skillForm.tingkat_dasar}
              onChange={(e) => setSkillForm((p) => ({ ...p, tingkat_dasar: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="dasar">Dasar</option>
              <option value="menengah">Menengah</option>
              <option value="lanjut">Lanjut</option>
            </select>
            <input
              placeholder="Deskripsi skill"
              value={skillForm.deskripsi}
              onChange={(e) => setSkillForm((p) => ({ ...p, deskripsi: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800">
              + Tambah Skill
            </button>
          </form>

          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-3">Skill</th>
                  <th className="py-2 px-3">Kategori</th>
                  <th className="py-2 px-3">Tingkat</th>
                  <th className="py-2 px-3">Prasyarat</th>
                  <th className="py-2 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {skills.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-bold text-navy-900">{s.nama_skill}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">{s.kategori?.nama_kategori}</td>
                    <td className="py-2.5 px-3"><DifficultyBadge level={s.tingkat_dasar} /></td>
                    <td className="py-2.5 px-3">
                      <div className="flex flex-wrap gap-1">
                        {(s.prasyaratItems || []).map((pr) => (
                          <span key={pr.id} className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                            {pr.prasyaratSkill?.nama_skill} (&ge;{Number(pr.skor_minimum)})
                            <button onClick={() => deletePrasyarat(pr.id)} className="text-rose-600 font-bold">&times;</button>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button onClick={() => deleteSkill(s.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Prasyarat */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-blue-600" /> Tambah Prasyarat Kompetensi
          </h2>
          <form onSubmit={addPrasyarat} className="grid sm:grid-cols-4 gap-3">
            <select
              value={prasForm.skill_id}
              onChange={(e) => setPrasForm((p) => ({ ...p, skill_id: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {skills.map((s) => <option key={s.id} value={s.id}>Skill: {s.nama_skill}</option>)}
            </select>
            <select
              value={prasForm.prasyarat_skill_id}
              onChange={(e) => setPrasForm((p) => ({ ...p, prasyarat_skill_id: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {skills.map((s) => <option key={s.id} value={s.id}>Prasyarat: {s.nama_skill}</option>)}
            </select>
            <input
              type="number"
              min="10"
              max="100"
              value={prasForm.skor_minimum}
              onChange={(e) => setPrasForm((p) => ({ ...p, skor_minimum: e.target.value }))}
              placeholder="Skor Minimum"
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700">
              + Kaitkan Prasyarat
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
