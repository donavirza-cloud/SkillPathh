import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Search, Sparkles } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { CompetencyBadge, DifficultyBadge } from '../../components/StatusBadge';

export default function EksplorasiSkillPage() {
  const [categories, setCategories] = useState([]);
  const [selectedKat, setSelectedKat] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalSkill, setModalSkill] = useState(null);
  const [targetSkor, setTargetSkor] = useState(80);
  const [prioritas, setPrioritas] = useState('sedang');
  const [feedback, setFeedback] = useState(null);

  const loadSkills = () => {
    setLoading(true);
    api
      .get('/mahasiswa/skills', { params: { ...(selectedKat ? { kategori_id: selectedKat } : {}), ...(search ? { search } : {}) } })
      .then((res) => setCategories(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSkills();
  }, [selectedKat]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadSkills();
  };

  const handleAddTarget = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/mahasiswa/targets', {
        skill_id: modalSkill.id,
        target_skor: Number(targetSkor),
        prioritas,
      });
      setFeedback({ type: 'success', text: res.data.message });
      setModalSkill(null);
      loadSkills();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah target skill.' });
    }
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Eksplorasi Skill</h1>
            <p className="text-sm text-slate-600 mt-1">
              Temukan kompetensi dari berbagai disiplin ilmu dan tambahkan ke target pengembangan Anda.
            </p>
          </div>
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari skill..."
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
            >
              Cari
            </button>
          </form>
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

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedKat('')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              selectedKat === ''
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedKat(String(cat.id))}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                selectedKat === String(cat.id)
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.nama_kategori}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card-surface p-6 h-48 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {categories.map((cat) => (
              cat.skills?.length > 0 && (
                <section key={cat.id} className="space-y-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-navy-900">{cat.nama_kategori}</h2>
                    <p className="text-xs text-slate-500">{cat.deskripsi}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {cat.skills.map((skill) => (
                      <div key={skill.id} className="card-surface p-5 flex flex-col justify-between hover:border-blue-300">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-base text-navy-900">{skill.nama_skill}</h3>
                            <DifficultyBadge level={skill.tingkat_dasar} />
                          </div>
                          <p className="text-xs text-slate-600 mt-2 leading-relaxed">{skill.deskripsi}</p>

                          {skill.prasyarat?.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-100">
                              <p className="text-[11px] font-bold text-slate-500 uppercase">Prasyarat:</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {skill.prasyarat.map((p) => (
                                  <span key={p.id} className="text-[11px] px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-medium">
                                    {p.nama_skill} (&ge;{p.skor_minimum})
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {skill.hasil_kompetensi && (
                            <div className="mt-3 flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-xl">
                              <span className="font-semibold text-slate-700">
                                Skor: {Number(skill.hasil_kompetensi.skor_akhir)}
                              </span>
                              <CompetencyBadge status={skill.hasil_kompetensi.status_kompetensi} />
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100">
                          {skill.target_mahasiswa ? (
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              Target Aktif (Target: {Number(skill.target_mahasiswa.target_skor)})
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setModalSkill(skill);
                                setTargetSkor(skill.target_skor_sistem || 80);
                              }}
                              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                              Tambah ke Target Skill
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )
            ))}
          </div>
        )}

        {/* Modal Tambah Target */}
        {modalSkill && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="card-surface max-w-md w-full p-6 space-y-4">
              <div className="flex items-center gap-2 text-navy-900 font-extrabold text-lg">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Tetapkan Target Kompetensi
              </div>
              <p className="text-sm text-slate-600">
                Skill: <strong className="text-navy-900">{modalSkill.nama_skill}</strong>
              </p>
              <form onSubmit={handleAddTarget} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Skor (10 - 100)</label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={targetSkor}
                    onChange={(e) => setTargetSkor(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Prioritas</label>
                  <select
                    value={prioritas}
                    onChange={(e) => setPrioritas(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="tinggi">Tinggi</option>
                    <option value="sedang">Sedang</option>
                    <option value="rendah">Rendah</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalSkill(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                  >
                    Simpan Target
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
