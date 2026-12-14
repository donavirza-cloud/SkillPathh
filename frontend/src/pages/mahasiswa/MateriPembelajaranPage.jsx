import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, ExternalLink, FileText, HelpCircle, PlayCircle, Search } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { DifficultyBadge } from '../../components/StatusBadge';

export default function MateriPembelajaranPage() {
  const { id } = useParams();
  const [categories, setCategories] = useState([]);
  const [materiList, setMateriList] = useState([]);
  const [detail, setDetail] = useState(null);
  const [kategoriId, setKategoriId] = useState('');
  const [tingkat, setTingkat] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/public/overview').then((res) => setCategories(res.data.data?.kategori || []));
  }, []);

  useEffect(() => {
    if (id) {
      setLoading(true);
      api
        .get(`/mahasiswa/materi/${id}`)
        .then((res) => setDetail(res.data.data))
        .finally(() => setLoading(false));
    } else {
      setDetail(null);
      loadMateri();
    }
  }, [id, kategoriId, tingkat]);

  const loadMateri = () => {
    setLoading(true);
    api
      .get('/mahasiswa/materi', {
        params: {
          ...(kategoriId ? { kategori_id: kategoriId } : {}),
          ...(tingkat ? { tingkat_kesulitan: tingkat } : {}),
          ...(search ? { search } : {}),
        },
      })
      .then((res) => setMateriList(res.data.data || []))
      .finally(() => setLoading(false));
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      {id ? (
        <div className="space-y-6">
          <Link to="/mahasiswa/materi" className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:underline">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Learning Center
          </Link>

          {loading || !detail ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">Memuat materi...</div>
          ) : (
            <div className="card-surface p-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                  {detail.kategori?.nama_kategori}
                </span>
                <DifficultyBadge level={detail.tingkat_kesulitan} />
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 capitalize">
                  {detail.tipe_materi}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 ml-auto">
                  <Clock className="w-3.5 h-3.5" /> {detail.estimasi_menit} menit
                </span>
              </div>

              <div>
                <h1 className="text-2xl font-extrabold text-navy-900">{detail.judul}</h1>
                <p className="text-sm text-slate-600 mt-2">{detail.deskripsi}</p>
              </div>

              {detail.skills?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {detail.skills.map((s) => (
                    <span key={s.id} className="text-xs font-semibold px-3 py-1 rounded-lg bg-purple-50 text-purple-700">
                      Skill: {s.nama_skill}
                    </span>
                  ))}
                </div>
              )}

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {detail.konten || 'Materi berbasis sumber eksternal. Klik tautan referensi di bawah untuk mempelajari lebih lanjut.'}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {detail.url_sumber && (
                  <a
                    href={detail.url_sumber}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Buka Sumber {detail.tipe_materi}
                  </a>
                )}
                {detail.kuisList?.map((k) => (
                  <Link
                    key={k.id}
                    to={`/mahasiswa/kuis?kuisId=${k.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-bold"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Kerjakan Kuis: {k.judul}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Learning Center</h1>
            <p className="text-sm text-slate-600 mt-1">
              Jelajahi artikel, video, dokumen, dan tautan pembelajaran terhubung dengan skill serta kuis evaluasi.
            </p>
          </div>

          <div className="card-surface p-4 flex flex-col md:flex-row gap-3">
            <select
              value={kategoriId}
              onChange={(e) => setKategoriId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">Semua Kategori Skill</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.nama_kategori}</option>
              ))}
            </select>

            <select
              value={tingkat}
              onChange={(e) => setTingkat(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">Semua Tingkat</option>
              <option value="dasar">Dasar</option>
              <option value="menengah">Menengah</option>
              <option value="lanjut">Lanjut</option>
            </select>

            <div className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari judul atau deskripsi materi..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button onClick={loadMateri} className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-bold">
                Filter
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => <div key={i} className="card-surface h-48 animate-pulse bg-slate-100" />)}
            </div>
          ) : materiList.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-slate-500">
              Tidak ada materi yang sesuai dengan filter.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {materiList.map((m) => (
                <div key={m.id} className="card-surface p-6 flex flex-col justify-between hover:border-blue-300">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-blue-600">{m.kategori?.nama_kategori}</span>
                      <DifficultyBadge level={m.tingkat_kesulitan} />
                    </div>
                    <h2 className="font-bold text-base text-navy-900 mt-2">{m.judul}</h2>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-3">{m.deskripsi}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {m.skills?.map((s) => (
                        <span key={s.id} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {s.nama_skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1 capitalize">
                      {m.tipe_materi === 'video' ? <PlayCircle className="w-3.5 h-3.5" /> : m.tipe_materi === 'dokumen' ? <FileText className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                      {m.tipe_materi} &bull; {m.estimasi_menit}m
                    </span>
                    <Link
                      to={`/mahasiswa/materi/${m.id}`}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Buka Materi &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
