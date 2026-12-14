import { useEffect, useState } from 'react';
import { ExternalLink, FileUp, FolderGit2, MessageSquare, Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { PortfolioStatusBadge } from '../../components/StatusBadge';

export default function PortofolioPage() {
  const [portfolios, setPortfolios] = useState([]);
  const [skills, setSkills] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    skill_id: '',
    judul: '',
    deskripsi: '',
    tautan_eksternal: '',
    jenis_tautan: 'github',
  });
  const [files, setFiles] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    api.get('/mahasiswa/portofolio').then((res) => setPortfolios(res.data.data || []));
    api.get('/mahasiswa/skills').then((res) => {
      const flat = (res.data.data || []).flatMap((c) => c.skills || []);
      setSkills(flat);
      if (flat.length > 0 && !form.skill_id) {
        setForm((p) => ({ ...p, skill_id: String(flat[0].id) }));
      }
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('skill_id', form.skill_id);
      fd.append('judul', form.judul);
      fd.append('deskripsi', form.deskripsi);
      if (form.tautan_eksternal) {
        fd.append('tautan_eksternal', form.tautan_eksternal);
        fd.append('jenis_tautan', form.jenis_tautan);
      }
      for (const f of files) {
        fd.append('files', f);
      }

      const res = await api.post('/mahasiswa/portofolio', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback({ type: 'success', text: res.data.message });
      setForm({ skill_id: skills[0]?.id ? String(skills[0].id) : '', judul: '', deskripsi: '', tautan_eksternal: '', jenis_tautan: 'github' });
      setFiles([]);
      setShowForm(false);
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal mengunggah portofolio.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/mahasiswa/portofolio/${id}`);
      setFeedback({ type: 'success', text: 'Portofolio dihapus.' });
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus portofolio.' });
    }
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Portofolio Karya</h1>
            <p className="text-sm text-slate-600 mt-1">
              Unggah file proyek dan tautan eksternal untuk bukti kompetensi nyata (bobot 30%) dengan penilaian otomatis sistem.
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Tutup Form' : 'Tambah Portofolio'}
          </button>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-navy-900">Unggah Portofolio Baru</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Karya</label>
                <input
                  type="text"
                  value={form.judul}
                  onChange={(e) => setForm((p) => ({ ...p, judul: e.target.value }))}
                  placeholder="Contoh: Aplikasi Kasir UMKM / Desain Kampanye Sosial"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Skill Terkait</label>
                <select
                  value={form.skill_id}
                  onChange={(e) => setForm((p) => ({ ...p, skill_id: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  required
                >
                  {skills.map((s) => (
                    <option key={s.id} value={s.id}>{s.nama_skill}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi Karya</label>
              <textarea
                rows={3}
                value={form.deskripsi}
                onChange={(e) => setForm((p) => ({ ...p, deskripsi: e.target.value }))}
                placeholder="Jelaskan tujuan, peran Anda, teknologi/metode yang digunakan, dan hasilnya..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Tautan Eksternal (Opsional jika unggah file)</label>
                <input
                  type="url"
                  value={form.tautan_eksternal}
                  onChange={(e) => setForm((p) => ({ ...p, tautan_eksternal: e.target.value }))}
                  placeholder="https://github.com/... atau https://behance.net/..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Tautan</label>
                <select
                  value={form.jenis_tautan}
                  onChange={(e) => setForm((p) => ({ ...p, jenis_tautan: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="github">GitHub</option>
                  <option value="behance">Behance</option>
                  <option value="youtube">YouTube</option>
                  <option value="website">Website</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Unggah File Gambar / Dokumen (Maks 3 file, @5MB: JPG, PNG, PDF, DOCX, PPTX, ZIP)
              </label>
              <input
                type="file"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
                className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800 disabled:opacity-50"
              >
                <FileUp className="w-4 h-4" />
                {submitting ? 'Mengunggah...' : 'Simpan Portofolio'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {portfolios.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-slate-500">
              <FolderGit2 className="w-10 h-10 text-blue-500 mx-auto mb-2" />
              Belum ada portofolio yang diunggah.
            </div>
          ) : (
            portfolios.map((p) => (
              <div key={p.id} className="card-surface p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-purple-700">{p.skill?.nama_skill}</span>
                      <PortfolioStatusBadge status={p.status_penilaian} />
                    </div>
                    <h2 className="text-lg font-bold text-navy-900 mt-1">{p.judul}</h2>
                    <p className="text-sm text-slate-600 mt-1">{p.deskripsi}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-[11px] text-slate-500">Skor Akhir</p>
                      <p className="text-2xl font-extrabold text-blue-700">{Number(p.skor_akhir || p.skor_sistem || 0)}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Hapus portofolio"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {p.tautan_eksternal && (
                    <a
                      href={p.tautan_eksternal}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-xs font-bold text-navy-900"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                      Tautan ({p.jenis_tautan || 'link'})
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
                      Lampiran: {f.nama_file_asli}
                    </a>
                  ))}
                </div>

                {(p.penilaianList || []).length > 0 && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    {p.penilaianList.map((rev) => (
                      <div key={rev.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                          <span className="inline-flex items-center gap-1.5">
                            <MessageSquare className="w-4 h-4" />
                            Ulasan Mentor: {rev.mentor?.user?.nama_lengkap}
                          </span>
                          <span>Skor Mentor: {Number(rev.skor_total)}</span>
                        </div>
                        {rev.komentar && <p className="text-xs text-slate-700">{rev.komentar}</p>}
                        {rev.saran_perbaikan && (
                          <p className="text-xs text-slate-600 italic">Saran: {rev.saran_perbaikan}</p>
                        )}
                        {rev.detailList?.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {rev.detailList.map((d) => (
                              <span key={d.id} className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-emerald-800">
                                {d.kriteria?.nama_kriteria}: <strong>{Number(d.skor)}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
