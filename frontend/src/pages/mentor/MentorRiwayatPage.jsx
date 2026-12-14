import { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MENTOR_MENU } from '../../config/menus';
import api from '../../services/api';

export default function MentorRiwayatPage() {
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/mentor/riwayat')
      .then((res) => setRiwayat(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout menuItems={MENTOR_MENU} roleLabel="Portal Mentor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Riwayat Penilaian Mentor</h1>
          <p className="text-sm text-slate-600 mt-1">Daftar karya mahasiswa yang telah Anda nilai.</p>
        </div>

        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">Memuat riwayat...</div>
        ) : riwayat.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500">
            <ClipboardCheck className="w-10 h-10 text-blue-500 mx-auto mb-2" />
            Belum ada riwayat penilaian portofolio.
          </div>
        ) : (
          <div className="space-y-4">
            {riwayat.map((r) => (
              <div key={r.id} className="card-surface p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-purple-700">{r.portofolio?.skill?.nama_skill}</span>
                    <h2 className="text-lg font-bold text-navy-900">{r.portofolio?.judul}</h2>
                    <p className="text-xs text-slate-500">
                      Mahasiswa: {r.portofolio?.mahasiswa?.user?.nama_lengkap} ({r.portofolio?.mahasiswa?.perguruanTinggi?.singkatan})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Skor Total</p>
                    <p className="text-2xl font-extrabold text-emerald-700">{Number(r.skor_total)}</p>
                  </div>
                </div>
                {r.komentar && <p className="text-sm text-slate-700">{r.komentar}</p>}
                {r.saran_perbaikan && <p className="text-xs text-slate-500 italic">Saran: {r.saran_perbaikan}</p>}
                <div className="flex flex-wrap gap-2">
                  {(r.detailList || []).map((d) => (
                    <span key={d.id} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                      {d.kriteria?.nama_kriteria}: <strong>{Number(d.skor)}</strong>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
