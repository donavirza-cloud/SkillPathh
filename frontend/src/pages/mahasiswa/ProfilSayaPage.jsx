import { useEffect, useRef, useState } from 'react';
import { Camera, Lock, Save, Trash2, Upload, UserCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

export default function ProfilSayaPage() {
  const { user, refreshUser } = useAuth();
  const [ptList, setPtList] = useState([]);
  const [form, setForm] = useState({
    nama_lengkap: user?.nama_lengkap || '',
    perguruan_tinggi_id: user?.mahasiswa?.perguruan_tinggi_id || '',
    nama_pt_manual: '',
    nim: user?.mahasiswa?.nim || '',
    program_studi: user?.mahasiswa?.program_studi || '',
    semester: user?.mahasiswa?.semester || 1,
    minat_karir: user?.mahasiswa?.minat_karir || '',
    bio: user?.mahasiswa?.bio || '',
  });
  const [pwd, setPwd] = useState({ password_lama: '', password_baru: '', konfirmasi_password: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get('/public/perguruan-tinggi').then((res) => setPtList(res.data.data || []));
  }, []);

  const handleSelectAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('avatar', avatarFile);
      const res = await api.post('/auth/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      setAvatarFile(null);
      setAvatarPreview(null);
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal mengunggah foto profil.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const res = await api.delete('/auth/avatar');
      await refreshUser();
      setAvatarFile(null);
      setAvatarPreview(null);
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus foto profil.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await api.put('/auth/profile', form);
      await refreshUser();
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal memperbarui profil.' });
    }
  };

  const handleChangePwd = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await api.put('/auth/password', pwd);
      setPwd({ password_lama: '', password_baru: '', konfirmasi_password: '' });
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Gagal mengubah password.' });
    }
  };

  const displayedAvatar = avatarPreview || user?.avatar_url;

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Profil Saya</h1>
          <p className="text-sm text-slate-600 mt-1">Kelola foto profil, identitas akademik, minat karir, dan keamanan akun Anda.</p>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl text-sm font-medium border ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {feedback.text}
          </div>
        )}

        {/* Foto Profil Card */}
        <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              {displayedAvatar ? (
                <img
                  src={displayedAvatar}
                  alt={user?.nama_lengkap}
                  className="w-24 h-24 rounded-2xl object-cover border-2 border-blue-200 shadow-sm"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-navy-800 via-blue-600 to-purple-600 text-white font-extrabold text-3xl flex items-center justify-center shadow-sm">
                  {(user?.nama_lengkap || 'S').charAt(0).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-blue-600 hover:bg-blue-50"
                title="Pilih foto profil"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h2 className="font-bold text-navy-900">Foto Profil Mahasiswa</h2>
              <p className="text-xs text-slate-500 mt-1">
                Format JPG, PNG, WEBP, atau GIF (maksimal 3 MB).
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleSelectAvatar}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {user?.avatar_url ? 'Ganti Foto' : 'Pilih Foto'}
                </button>
                {avatarFile && (
                  <button
                    type="button"
                    onClick={handleUploadAvatar}
                    disabled={uploadingAvatar}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingAvatar ? 'Mengunggah...' : 'Simpan Foto'}
                  </button>
                )}
                {user?.avatar_url && !avatarFile && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={uploadingAvatar}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-4">
          <h2 className="font-bold text-navy-900 flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-blue-600" /> Data Mahasiswa
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={form.nama_lengkap}
                onChange={(e) => setForm((p) => ({ ...p, nama_lengkap: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Asal Perguruan Tinggi</label>
              <select
                value={form.perguruan_tinggi_id}
                onChange={(e) => setForm((p) => ({ ...p, perguruan_tinggi_id: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {ptList.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.nama_pt}{pt.singkatan ? ` (${pt.singkatan})` : ''}
                  </option>
                ))}
                <option value="other">Other (Ketik Nama Perguruan Tinggi Manual)</option>
              </select>
              {String(form.perguruan_tinggi_id) === 'other' && (
                <input
                  type="text"
                  value={form.nama_pt_manual}
                  onChange={(e) => setForm((p) => ({ ...p, nama_pt_manual: e.target.value }))}
                  placeholder="Ketik nama perguruan tinggi Anda"
                  className="w-full mt-2 px-3.5 py-2 rounded-xl border border-blue-300 bg-blue-50/40 text-sm"
                  required
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">NIM</label>
              <input
                type="text"
                value={form.nim}
                onChange={(e) => setForm((p) => ({ ...p, nim: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Program Studi</label>
              <input
                type="text"
                value={form.program_studi}
                onChange={(e) => setForm((p) => ({ ...p, program_studi: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Semester</label>
              <input
                type="number"
                min="1"
                max="14"
                value={form.semester}
                onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Minat Karir</label>
              <input
                type="text"
                value={form.minat_karir}
                onChange={(e) => setForm((p) => ({ ...p, minat_karir: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Bio Singkat</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800">
              <Save className="w-4 h-4" /> Simpan Profil
            </button>
          </div>
        </form>

        <form onSubmit={handleChangePwd} className="card-surface p-6 space-y-4">
          <h2 className="font-bold text-navy-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-purple-600" /> Ubah Password
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <input
              type="password"
              placeholder="Password Lama"
              value={pwd.password_lama}
              onChange={(e) => setPwd((p) => ({ ...p, password_lama: e.target.value }))}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              required
            />
            <input
              type="password"
              placeholder="Password Baru"
              value={pwd.password_baru}
              onChange={(e) => setPwd((p) => ({ ...p, password_baru: e.target.value }))}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              required
            />
            <input
              type="password"
              placeholder="Konfirmasi Password Baru"
              value={pwd.konfirmasi_password}
              onChange={(e) => setPwd((p) => ({ ...p, konfirmasi_password: e.target.value }))}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              required
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
              Perbarui Password
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
