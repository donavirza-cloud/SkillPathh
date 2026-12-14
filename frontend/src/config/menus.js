import {
  Award,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  FolderGit2,
  HelpCircle,
  LayoutDashboard,
  Route,
  Target,
  TrendingUp,
  UserCircle,
} from 'lucide-react';

export const MAHASISWA_MENU = [
  { to: '/mahasiswa/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/mahasiswa/eksplorasi', label: 'Eksplorasi Skill', icon: Compass },
  { to: '/mahasiswa/target', label: 'Target Kompetensi', icon: Target },
  { to: '/mahasiswa/tes', label: 'Tes Kemampuan', icon: ClipboardCheck },
  { to: '/mahasiswa/materi', label: 'Materi Pembelajaran', icon: BookOpen },
  { to: '/mahasiswa/kuis', label: 'Kuis', icon: HelpCircle },
  { to: '/mahasiswa/portofolio', label: 'Portofolio', icon: FolderGit2 },
  { to: '/mahasiswa/jalur-belajar', label: 'Jalur Belajar', icon: Route },
  { to: '/mahasiswa/perkembangan', label: 'Perkembangan Skill', icon: TrendingUp },
  { to: '/mahasiswa/skillbot', label: 'SkillBot', icon: Bot },
  { to: '/mahasiswa/profil', label: 'Profil Saya', icon: UserCircle },
];

export const ADMIN_MENU = [
  { to: '/admin/dashboard', label: 'Statistik & Analitik', icon: LayoutDashboard },
  { to: '/admin/master', label: 'Master PT & Pengguna', icon: UserCircle },
  { to: '/admin/kompetensi', label: 'Kategori, Skill & Prasyarat', icon: Compass },
  { to: '/admin/konten', label: 'Materi, Tes & Kuis', icon: BookOpen },
  { to: '/admin/sistem', label: 'Penilaian & SkillBot', icon: Bot },
];
