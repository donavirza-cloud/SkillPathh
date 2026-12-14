import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, HelpCircle, Send } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { DifficultyBadge } from '../../components/StatusBadge';

export default function KuisPage() {
  const [searchParams] = useSearchParams();
  const [kuisList, setKuisList] = useState([]);
  const [activeKuis, setActiveKuis] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadKuis = () => {
    setLoading(true);
    api
      .get('/mahasiswa/kuis')
      .then((res) => setKuisList(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadKuis();
    const kId = searchParams.get('kuisId');
    if (kId) {
      startKuis(kId);
    }
  }, []);

  const startKuis = async (id) => {
    setResult(null);
    setAnswers({});
    try {
      const res = await api.get(`/mahasiswa/kuis/${id}`);
      setActiveKuis(res.data.data);
    } catch {
      setActiveKuis(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeKuis) return;

    const payload = (activeKuis.soalList || []).map((s) => ({
      soal_kuis_id: s.id,
      opsi_id: answers[s.id] || null,
    }));

    setSubmitting(true);
    try {
      const res = await api.post(`/mahasiswa/kuis/${activeKuis.id}/submit`, { jawaban: payload });
      setResult(res.data.data);
      loadKuis();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        {!activeKuis ? (
          <>
            <div>
              <h1 className="text-2xl font-extrabold text-navy-900">Kuis Pembelajaran</h1>
              <p className="text-sm text-slate-600 mt-1">
                Uji pemahaman materi pembelajaran Anda dan perbarui skor kompetensi (bobot kuis 30%).
              </p>
            </div>

            {loading ? (
              <div className="card-surface p-8 text-center text-sm text-slate-500">Memuat daftar kuis...</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {kuisList.map((k) => (
                  <div key={k.id} className="card-surface p-6 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-purple-700">{k.skill?.nama_skill}</span>
                        <DifficultyBadge level={k.tingkat_kesulitan} />
                      </div>
                      <h2 className="text-lg font-bold text-navy-900 mt-1">{k.judul}</h2>
                      <p className="text-sm text-slate-600 mt-1">{k.deskripsi}</p>
                      {k.materi && (
                        <p className="text-xs text-blue-600 font-medium mt-2">Materi terkait: {k.materi.judul}</p>
                      )}
                      <div className="flex gap-4 mt-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5" /> {k.jumlah_soal} Soal</span>
                        <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {k.durasi_menit} Menit</span>
                      </div>
                      {k.percobaan_terakhir && (
                        <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex justify-between">
                          <span>Skor Terakhir: <strong>{k.percobaan_terakhir.skor}</strong></span>
                          <span className={k.percobaan_terakhir.lulus ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                            {k.percobaan_terakhir.lulus ? 'Lulus' : 'Belum Lulus'}
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => startKuis(k.id)}
                      disabled={k.jumlah_soal === 0}
                      className="w-full py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800 disabled:opacity-50"
                    >
                      {k.percobaan_terakhir ? 'Kerjakan Ulang Kuis' : 'Mulai Kuis'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : result ? (
          <div className="space-y-6">
            <button
              onClick={() => { setActiveKuis(null); setResult(null); }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Kuis
            </button>

            <div className="card-surface p-8 bg-gradient-to-r from-navy-900 to-purple-800 text-white border-0">
              <div className="flex items-center gap-2 text-emerald-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5" /> Kuis Selesai
              </div>
              <h2 className="text-2xl font-extrabold mt-2">{result.kuis_judul}</h2>
              <p className="text-sm text-purple-100 mt-1">Skill: {result.skill}</p>
              <div className="flex gap-8 mt-4">
                <div>
                  <p className="text-xs text-purple-200">Skor</p>
                  <p className="text-3xl font-extrabold">{result.skor}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-200">Benar</p>
                  <p className="text-3xl font-extrabold">{result.jumlah_benar}/{result.jumlah_soal}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-200">Status</p>
                  <p className="text-xl font-bold mt-1">{result.lulus ? 'Lulus' : 'Perlu Mengulang'}</p>
                </div>
              </div>
            </div>

            <div className="card-surface p-6 space-y-3">
              <h3 className="font-bold text-navy-900">Pembahasan</h3>
              {result.detail_jawaban.map((d, idx) => (
                <div key={d.soal_kuis_id} className={`p-4 rounded-xl border ${d.is_benar ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
                  <p className="text-sm font-bold text-navy-900">{idx + 1}. {d.pertanyaan}</p>
                  {d.pembahasan && <p className="text-xs text-slate-600 mt-1">{d.pembahasan}</p>}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveKuis(null)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600"
              >
                <ArrowLeft className="w-4 h-4" /> Batal
              </button>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                {Object.keys(answers).length}/{activeKuis.soalList?.length || 0} Terjawab
              </span>
            </div>

            <div className="card-surface p-6">
              <h1 className="text-xl font-extrabold text-navy-900">{activeKuis.judul}</h1>
              <p className="text-sm text-slate-600 mt-1">{activeKuis.deskripsi}</p>
            </div>

            {(activeKuis.soalList || []).map((soal, idx) => (
              <div key={soal.id} className="card-surface p-6 space-y-3">
                <p className="font-bold text-navy-900">{idx + 1}. {soal.pertanyaan}</p>
                <div className="space-y-2">
                  {(soal.opsiList || []).map((op) => (
                    <label
                      key={op.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${
                        answers[soal.id] === op.id ? 'bg-blue-50 border-blue-500' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`kuis_soal_${soal.id}`}
                        checked={answers[soal.id] === op.id}
                        onChange={() => setAnswers((prev) => ({ ...prev, [soal.id]: op.id }))}
                        className="mt-0.5"
                      />
                      <span className="text-sm"><strong>{op.label}.</strong> {op.teks_opsi}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Memproses...' : 'Kirim Jawaban Kuis'}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
