import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  Layers,
  MessageSquare,
  Palette,
  SearchCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';

const ICON_MAP = {
  Code2,
  Palette,
  Briefcase,
  MessageSquare,
  SearchCheck,
  Users,
};

export default function LandingPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/overview')
      .then((res) => setOverview(res.data.data))
      .catch(() => setOverview(null))
      .finally(() => setLoading(false));
  }, []);

  const stats = overview?.stats || {
    total_kategori: 6,
    total_skill: 30,
    total_perguruan_tinggi: 5,
    total_mahasiswa: 3,
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.22),transparent_45%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 relative z-10 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-purple-300" />
              Untuk Seluruh Mahasiswa Lintas Perguruan Tinggi &amp; Jurusan
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              SkillPath: Petakan Kompetensi, Bangun Jalur Belajar Adaptif
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Platform pemetaan kompetensi dan rekomendasi pengembangan skill berbasis analisis kesenjangan
              (<em>Skill Gap Analysis</em>) dari tes kemampuan, kuis, hingga portofolio karya mahasiswa.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-sm shadow-lg hover:from-blue-600 hover:to-purple-700 transition-all"
              >
                Mulai Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/15 transition-colors"
              >
                Masuk ke Akun
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  Ekosistem SkillPath
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-xs font-semibold">
                  Database Terhubung
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-4 rounded-xl bg-white/10 border border-white/10">
                  <p className="text-2xl font-extrabold">{stats.total_kategori}</p>
                  <p className="text-xs text-slate-200 mt-0.5">Bidang Keahlian</p>
                </div>
                <div className="p-4 rounded-xl bg-white/10 border border-white/10">
                  <p className="text-2xl font-extrabold">{stats.total_skill}</p>
                  <p className="text-xs text-slate-200 mt-0.5">Kompetensi Terpetakan</p>
                </div>
                <div className="p-4 rounded-xl bg-white/10 border border-white/10">
                  <p className="text-2xl font-extrabold">{stats.total_perguruan_tinggi}</p>
                  <p className="text-xs text-slate-200 mt-0.5">Perguruan Tinggi</p>
                </div>
                <div className="p-4 rounded-xl bg-white/10 border border-white/10">
                  <p className="text-2xl font-extrabold">{stats.total_mahasiswa}</p>
                  <p className="text-xs text-slate-200 mt-0.5">Mahasiswa Terdaftar</p>
                </div>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-xs text-blue-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                Skor terpadu: Tes (40%) + Kuis (30%) + Portofolio (30%)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Skill dari Database */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
              Lintas Disiplin Ilmu
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
              Kategori Bidang Keahlian
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Tidak terbatas pada teknologi informasi — mahasiswa desain, bisnis, komunikasi, riset, hingga organisasi dapat memetakan kompetensinya.
          </p>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-surface p-6 h-44 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(overview?.kategori || []).map((kat) => {
              const IconComp = ICON_MAP[kat.ikon] || Layers;
              return (
                <div key={kat.id} className="card-surface p-6 hover:-translate-y-0.5 hover:border-blue-300">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">{kat.nama_kategori}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{kat.deskripsi}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {(kat.skills || []).slice(0, 4).map((sk) => (
                      <span
                        key={sk.id}
                        className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                      >
                        {sk.nama_skill}
                      </span>
                    ))}
                    {(kat.skills || []).length > 4 && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700">
                        +{kat.skills.length - 4} lainnya
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cara Kerja & Fitur Unggulan */}
      <section className="bg-white border-t border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Cara Kerja &amp; Fitur Unggulan SkillPath
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Dari pemetaan awal hingga rekomendasi jalur belajar adaptif yang diperbarui otomatis setiap kali kemampuan Anda berkembang.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Target, title: '1. Pilih Target Skill', desc: 'Tentukan kompetensi sasaran dan target skor sesuai minat karir Anda.' },
              { icon: BarChart3, title: '2. Tes & Skill Gap', desc: 'Ukur kemampuan lewat tes, kuis, dan portofolio untuk menemukan gap.' },
              { icon: BookOpen, title: '3. Jalur Belajar Adaptif', desc: 'Sistem mengurutkan materi berdasarkan prasyarat, gap, dan tingkat kesulitan.' },
              { icon: Bot, title: '4. Konsultasi SkillBot', desc: 'Tanyakan skor, status portofolio, hingga materi prioritas langsung ke database.' },
            ].map((item) => (
              <div key={item.title} className="p-6 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-navy-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto bg-navy-950 text-slate-300 py-8 border-t border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 font-semibold text-white">
            <Compass className="w-4 h-4 text-blue-400" />
            SkillPath — Platform Pemetaan Kompetensi Mahasiswa
          </div>
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} SkillPath. Dibangun dengan React, Express, Sequelize, dan MySQL.
          </p>
        </div>
      </footer>
    </div>
  );
}
