export function CompetencyBadge({ status }) {
  const styles = {
    perlu_ditingkatkan: 'bg-rose-50 text-rose-700 border-rose-200',
    berkembang: 'bg-amber-50 text-amber-700 border-amber-200',
    baik: 'bg-blue-50 text-blue-700 border-blue-200',
    sangat_baik: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  const labels = {
    perlu_ditingkatkan: 'Perlu ditingkatkan',
    berkembang: 'Berkembang',
    baik: 'Baik',
    sangat_baik: 'Sangat baik',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles.perlu_ditingkatkan}`}>
      {labels[status] || status}
    </span>
  );
}

export function DifficultyBadge({ level }) {
  const styles = {
    dasar: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    menengah: 'bg-blue-50 text-blue-700 border-blue-200',
    lanjut: 'bg-purple-50 text-purple-700 border-purple-200',
    campuran: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${styles[level] || styles.dasar}`}>
      {level}
    </span>
  );
}

export function PortfolioStatusBadge({ status }) {
  const styles = {
    menunggu: 'bg-amber-50 text-amber-700 border-amber-200',
    dinilai_sistem: 'bg-blue-50 text-blue-700 border-blue-200',
    dinilai_mentor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    revisi: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  const labels = {
    menunggu: 'Diproses Sistem',
    dinilai_sistem: 'Dinilai Otomatis',
    dinilai_mentor: 'Tervalidasi Admin',
    revisi: 'Perlu Revisi',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles.menunggu}`}>
      {labels[status] || status}
    </span>
  );
}
