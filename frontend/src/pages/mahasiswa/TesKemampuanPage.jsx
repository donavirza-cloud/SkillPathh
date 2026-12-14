import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardCheck, Clock, Send } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';
import { DifficultyBadge } from '../../components/StatusBadge';

export default function TesKemampuanPage() {
  const [tests, setTests] = useState([]);
  const [activeTes, setActiveTes] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadTests = () => {
    setLoading(true);
    api
      .get('/mahasiswa/tes')
      .then((res) => setTests(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTests();
  }, []);

  const startTes = async (id) => {
    setError('');
    setResult(null);
    setAnswers({});
    try {
      const res = await api.get(`/mahasiswa/tes/${id}`);
      setActiveTes(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat soal tes.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeTes) return;

    const payload = (activeTes.soalList || []).map((s) => ({
      soal_id: s.id,
      opsi_id: answers[s.id] || null,
    }));

    setSubmitting(true);
    setError('');
    try {
      const res = await api.post(`/mahasiswa/tes/${activeTes.id}/submit`, { jawaban: payload });
      setResult(res.data.data);
      loadTests();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengirim jawaban tes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-6">
        {!activeTes ? (
          <>
            <div>
              <h1 className="text-2xl font-extrabold text-navy-900">Tes Kemampuan</h1>
              <p className="text-sm text-slate-600 mt-1">
                Kerjakan tes pemetaan kompetensi untuk mengukur kemampuan awal dan memperbarui jalur belajar Anda.
              </p>
            </div>

            {error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">{error}</div>}

            {loading ? (
              <div className="card-surface p-8 text-center text-sm text-slate-500">Memuat daftar tes...</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {tests.map((t) => (
                  <div key={t.id} className="card-surface p-6 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-blue-600">{t.kategori?.nama_kategori || 'Lintas Bidang'}</span>
                        <DifficultyBadge level={t.tingkat} />
                      </div>
                      <h2 className="text-lg font-bold text-navy-900 mt-1">{t.judul}</h2>
                      <p className="text-sm text-slate-600 mt-1.5">{t.deskripsi}</p>

                      <div className="flex flex-wrap gap-4 mt-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <ClipboardCheck className="w-4 h-4 text-blue-600" />
                          {t.jumlah_soal} Soal
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-4 h-4 text-purple-600" />
                          {t.durasi_menit} Menit
                        </span>
                        <span>Passing Score: <strong>{t.passing_score}</strong></span>
                      </div>

                      {t.riwayat_terakhir && (
                        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex items-center justify-between">
                          <span>Skor Terakhir: <strong className="text-navy-900">{t.riwayat_terakhir.skor_total}</strong></span>
                          <span className="text-slate-500">
                            {t.riwayat_terakhir.jumlah_benar}/{t.riwayat_terakhir.jumlah_soal} benar
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => startTes(t.id)}
                      disabled={t.jumlah_soal === 0}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-navy-800 to-blue-600 text-white text-sm font-bold hover:opacity-95 disabled:opacity-50"
                    >
                      {t.riwayat_terakhir ? 'Kerjakan Ulang Tes' : 'Mulai Tes Sekarang'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : result ? (
          <div className="space-y-6">
            <button
              onClick={() => { setActiveTes(null); setResult(null); }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Tes
            </button>

            <div className="card-surface p-8 bg-gradient-to-r from-navy-900 to-blue-800 text-white border-0">
              <div className="flex items-center gap-2 text-emerald-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5" />
                Tes Selesai &amp; Kompetensi Diperbarui
              </div>
              <h2 className="text-2xl font-extrabold mt-2">{result.tes_judul}</h2>
              <div className="flex flex-wrap gap-6 mt-4">
                <div>
                  <p className="text-xs text-blue-200">Skor Total</p>
                  <p className="text-3xl font-extrabold">{result.skor_total}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-200">Jawaban Benar</p>
                  <p className="text-3xl font-extrabold">{result.jumlah_benar}/{result.jumlah_soal}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-200">Status</p>
                  <p className="text-xl font-bold mt-1">{result.lulus ? 'Lulus Passing Score' : 'Perlu Penguatan'}</p>
                </div>
              </div>
            </div>

            <div className="card-surface p-6 space-y-4">
              <h3 className="text-lg font-bold text-navy-900">Hasil per Kompetensi (Skill)</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {result.breakdown_kompetensi.map((bk) => (
                  <div key={bk.skill_id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-navy-900">{bk.nama_skill}</p>
                      <p className="text-xs text-slate-500">{bk.jumlah_benar} benar dari {bk.jumlah_soal} soal</p>
                    </div>
                    <span className="text-xl font-extrabold text-blue-700">{bk.skor}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface p-6 space-y-4">
              <h3 className="text-lg font-bold text-navy-900">Pembahasan Jawaban</h3>
              {result.detail_jawaban.map((d, idx) => (
                <div key={d.soal_id} className={`p-4 rounded-xl border ${d.is_benar ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'}`}>
                  <p className="text-sm font-bold text-navy-900">
                    {idx + 1}. {d.pertanyaan}
                  </p>
                  <p className={`text-xs font-bold mt-1 ${d.is_benar ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {d.is_benar ? 'Jawaban Benar' : 'Jawaban Kurang Tepat'}
                  </p>
                  {d.pembahasan && <p className="text-xs text-slate-600 mt-1.5">Pembahasan: {d.pembahasan}</p>}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTes(null)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-navy-900"
              >
                <ArrowLeft className="w-4 h-4" /> Batal
              </button>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                {Object.keys(answers).length} / {activeTes.soalList?.length || 0} Terjawab
              </span>
            </div>

            <div className="card-surface p-6">
              <h1 className="text-xl font-extrabold text-navy-900">{activeTes.judul}</h1>
              <p className="text-sm text-slate-600 mt-1">{activeTes.deskripsi}</p>
            </div>

            {(activeTes.soalList || []).map((soal, idx) => (
              <div key={soal.id} className="card-surface p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-purple-700">{soal.skill?.nama_skill}</span>
                  <DifficultyBadge level={soal.tingkat_kesulitan} />
                </div>
                <p className="font-bold text-navy-900">
                  {idx + 1}. {soal.pertanyaan}
                </p>
                <div className="space-y-2 pt-1">
                  {(soal.opsiList || []).map((op) => (
                    <label
                      key={op.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        answers[soal.id] === op.id
                          ? 'bg-blue-50 border-blue-500 text-navy-900'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`soal_${soal.id}`}
                        checked={answers[soal.id] === op.id}
                        onChange={() => setAnswers((prev) => ({ ...prev, [soal.id]: op.id }))}
                        className="mt-0.5"
                      />
                      <span className="text-sm">
                        <strong className="mr-1.5">{op.label}.</strong>
                        {op.teks_opsi}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Menilai Jawaban...' : 'Kirim Jawaban Tes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
