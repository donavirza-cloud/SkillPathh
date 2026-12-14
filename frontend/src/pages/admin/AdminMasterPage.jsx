import { useEffect, useState } from 'react';
import { Building2, Plus, Trash2, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { ADMIN_MENU } from '../../config/menus';
import api from '../../services/api';

export default function AdminMasterPage() {
  const [ptList, setPtList] = useState([]);
  const [users, setUsers] = useState([]);
  const [ptForm, setPtForm] = useState({ kode_pt: '', nama_pt: '', singkatan: '', jenis: 'universitas', kota: '', provinsi: '' });
  const [userForm, setUserForm] = useState({
    nama_lengkap: '', email: '', password: '', role: 'mahasiswa',
    perguruan_tinggi_id: '', nim: '', program_studi: '', semester: '1',
  });
  const [feedback, setFeedback] = useState(null);

  const loadAll = () => {
    api.get('/admin/perguruan-tinggi').then((res) => {
      const list = res.data.data || [];
      setPtList(list);
      if (list.length > 0 && !userForm.perguruan_tinggi_id) {
        setUserForm((p) => ({ ...p, perguruan_tinggi_id: String(list[0].id) }));
      }
    });
    api.get('/admin/users').then((res) => setUsers(res.data.data || []));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddPt = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/perguruan-tinggi', ptForm);
      setFeedback({ type: 'success', text: res.data.message });
      setPtForm({ kode_pt: '', nama_pt: '', singkatan: '', jenis: 'universitas', kota: '', provinsi: '' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah perguruan tinggi.' });
    }
  };

  const handleDeletePt = async (id) => {
    try {
      await api.delete(`/admin/perguruan-tinggi/${id}`);
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Perguruan tinggi masih digunakan.' });
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/users', userForm);
      setFeedback({ type: 'success', text: res.data.message });
      setUserForm((p) => ({ ...p, nama_lengkap: '', email: '', password: '', nim: '', program_studi: '', keahlian_utama: '', instansi: '' }));
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menambah pengguna.' });
    }
  };

  const handleToggleActive = async (u) => {
    await api.put(`/admin/users/${u.id}`, { is_active: !u.is_active });
    loadAll();
  };

  const handleDeleteUser = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus pengguna.' });
    }
  };

  return (
    <DashboardLayout menuItems={ADMIN_MENU} roleLabel="Administrator SkillPath">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Master Perguruan Tinggi &amp; Pengguna</h1>
          <p className="text-sm text-slate-600 mt-1">Kelola daftar kampus, akun mahasiswa, dan akun administrator.</p>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {/* Perguruan Tinggi */}
        <div className="card-surface p-6 space-y-5">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" /> Data Perguruan Tinggi
          </h2>
          <form onSubmit={handleAddPt} className="grid sm:grid-cols-6 gap-3">
            <input
              placeholder="Kode PT"
              value={ptForm.kode_pt}
              onChange={(e) => setPtForm((p) => ({ ...p, kode_pt: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              placeholder="Nama Perguruan Tinggi *"
              value={ptForm.nama_pt}
              onChange={(e) => setPtForm((p) => ({ ...p, nama_pt: e.target.value }))}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              required
            />
            <input
              placeholder="Singkatan"
              value={ptForm.singkatan}
              onChange={(e) => setPtForm((p) => ({ ...p, singkatan: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              placeholder="Kota"
              value={ptForm.kota}
              onChange={(e) => setPtForm((p) => ({ ...p, kota: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Tambah PT
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-3">Kode</th>
                  <th className="py-2 px-3">Nama Perguruan Tinggi</th>
                  <th className="py-2 px-3">Singkatan</th>
                  <th className="py-2 px-3">Kota</th>
                  <th className="py-2 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ptList.map((pt) => (
                  <tr key={pt.id}>
                    <td className="py-2.5 pr-3 text-xs font-mono">{pt.kode_pt || '-'}</td>
                    <td className="py-2.5 px-3 font-semibold text-navy-900">{pt.nama_pt}</td>
                    <td className="py-2.5 px-3">{pt.singkatan || '-'}</td>
                    <td className="py-2.5 px-3 text-slate-600">{pt.kota || '-'}</td>
                    <td className="py-2.5 pl-3 text-right">
                      <button onClick={() => handleDeletePt(pt.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Users & Mentors */}
        <div className="card-surface p-6 space-y-5">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" /> Kelola Pengguna
          </h2>

          <form onSubmit={handleAddUser} className="grid sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <input
              placeholder="Nama Lengkap *"
              value={userForm.nama_lengkap}
              onChange={(e) => setUserForm((p) => ({ ...p, nama_lengkap: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              required
            />
            <input
              type="email"
              placeholder="Email *"
              value={userForm.email}
              onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              required
            />
            <input
              type="password"
              placeholder="Password *"
              value={userForm.password}
              onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              required
            />
            <select
              value={userForm.role}
              onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="mahasiswa">Role: Mahasiswa</option>
              <option value="admin">Role: Admin</option>
            </select>

            {userForm.role === 'mahasiswa' && (
              <>
                <select
                  value={userForm.perguruan_tinggi_id}
                  onChange={(e) => setUserForm((p) => ({ ...p, perguruan_tinggi_id: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {ptList.map((pt) => <option key={pt.id} value={pt.id}>{pt.nama_pt}</option>)}
                </select>
                <input
                  placeholder="NIM *"
                  value={userForm.nim}
                  onChange={(e) => setUserForm((p) => ({ ...p, nim: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  required
                />
                <input
                  placeholder="Program Studi *"
                  value={userForm.program_studi}
                  onChange={(e) => setUserForm((p) => ({ ...p, program_studi: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  required
                />
              </>
            )}

            <button type="submit" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800">
              + Buat Akun
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-3">Nama</th>
                  <th className="py-2 px-3">Email</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 px-3">Detail</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-bold text-navy-900">{u.nama_lengkap}</td>
                    <td className="py-2.5 px-3 text-slate-600">{u.email}</td>
                    <td className="py-2.5 px-3 uppercase text-xs font-bold text-blue-700">{u.role}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">
                      {u.mahasiswa
                        ? `${u.mahasiswa.perguruanTinggi?.singkatan || ''} • ${u.mahasiswa.program_studi}`
                        : u.mentor
                          ? u.mentor.keahlian_utama
                          : 'Administrator'}
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => handleToggleActive(u)}
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                      >
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
