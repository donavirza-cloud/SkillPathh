import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Compass, Search, UserPlus } from 'lucide-react';
import api from '../services/api';
import { getDashboardPathByRole, useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [ptList, setPtList] = useState([]);
  const [ptSearch, setPtSearch] = useState('');
  const [form, setForm] = useState({
    nama_lengkap: '',
    email: '',
    password: '',
    konfirmasi_password: '',
    perguruan_tinggi_id: '',
    nama_pt_manual: '',
    jenis_pt_manual: 'universitas',
    kota_pt_manual: '',
    nim: '',
    program_studi: '',
    semester: '1',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/public/perguruan-tinggi')
      .then((res) => {
        const list = res.data.data || [];
        setPtList(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, perguruan_tinggi_id: String(list[0].id) }));
        }
      })
      .catch(() => setError('Gagal memuat daftar perguruan tinggi.'));
  }, []);

  const filteredPt = useMemo(() => {
    const q = ptSearch.trim().toLowerCase();
    if (!q) return ptList;
    return ptList.filter(
      (pt) =>
        pt.nama_pt.toLowerCase().includes(q) ||
        (pt.singkatan || '').toLowerCase().includes(q) ||
        (pt.kota || '').toLowerCase().includes(q)
    );
  }, [ptList, ptSearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (form.password !== form.konfirmasi_password) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    if (form.perguruan_tinggi_id === 'other' && form.nama_pt_manual.trim().length < 3) {
      setError('Ketik nama perguruan tinggi Anda secara lengkap (minimal 3 karakter).');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        nama_lengkap: form.nama_lengkap,
        email: form.email,
        password: form.password,
        konfirmasi_password: form.konfirmasi_password,
        perguruan_tinggi_id: form.perguruan_tinggi_id === 'other' ? 'other' : Number(form.perguruan_tinggi_id),
        ...(form.perguruan_tinggi_id === 'other'
          ? {
              nama_pt_manual: form.nama_pt_manual.trim(),
              jenis_pt_manual: form.jenis_pt_manual,
              kota_pt_manual: form.kota_pt_manual.trim(),
            }
          : {}),
        nim: form.nim,
        program_studi: form.program_studi,
        semester: Number(form.semester),
      });
      navigate(getDashboardPathByRole(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal. Periksa kembali data Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-800 via-blue-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold text-navy-900">SkillPath</span>
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Registrasi Mahasiswa</h1>
          <p className="mt-1 text-sm text-slate-600">
            Terbuka untuk seluruh mahasiswa dari berbagai perguruan tinggi dan program studi
          </p>
        </div>

        <div className="card-surface p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                name="nama_lengkap"
                value={form.nama_lengkap}
                onChange={handleChange}
                placeholder="Contoh: Dina Kartika Putri"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="dina.kartika@student.ac.id"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Konfirmasi Password</label>
                <input
                  type="password"
                  name="konfirmasi_password"
                  value={form.konfirmasi_password}
                  onChange={handleChange}
                  placeholder="Ulangi password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Asal Perguruan Tinggi</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={ptSearch}
                  onChange={(e) => setPtSearch(e.target.value)}
                  placeholder="Cari nama, singkatan (UI, ITB, PENS...), atau kota kampus..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                name="perguruan_tinggi_id"
                value={form.perguruan_tinggi_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {filteredPt.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.nama_pt}{pt.singkatan ? ` (${pt.singkatan})` : ''}{pt.kota ? ` - ${pt.kota}` : ''}
                  </option>
                ))}
                <option value="other">Other (Lainnya — Ketik Nama Perguruan Tinggi Secara Manual)</option>
              </select>
            </div>

            {form.perguruan_tinggi_id === 'other' && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
                <p className="text-xs font-bold text-navy-900">
                  Masukkan Data Perguruan Tinggi Anda Secara Manual
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap Perguruan Tinggi *
                  </label>
                  <input
                    type="text"
                    name="nama_pt_manual"
                    value={form.nama_pt_manual}
                    onChange={handleChange}
                    placeholder="Contoh: Universitas Muhammadiyah Yogyakarta / Bina Nusantara"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Kampus</label>
                    <select
                      name="jenis_pt_manual"
                      value={form.jenis_pt_manual}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    >
                      <option value="universitas">Universitas</option>
                      <option value="institut">Institut</option>
                      <option value="politeknik">Politeknik</option>
                      <option value="sekolah_tinggi">Sekolah Tinggi</option>
                      <option value="akademi">Akademi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kota (Opsional)</label>
                    <input
                      type="text"
                      name="kota_pt_manual"
                      value={form.kota_pt_manual}
                      onChange={handleChange}
                      placeholder="Contoh: Bandung"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">NIM</label>
                <input
                  type="text"
                  name="nim"
                  value={form.nim}
                  onChange={handleChange}
                  placeholder="2306123456"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Program Studi</label>
                <input
                  type="text"
                  name="program_studi"
                  value={form.program_studi}
                  onChange={handleChange}
                  placeholder="Contoh: Psikologi / TI"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Semester</label>
                <select
                  name="semester"
                  value={form.semester}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              {submitting ? 'Mendaftarkan...' : 'Daftar Akun Mahasiswa'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:text-blue-700">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
