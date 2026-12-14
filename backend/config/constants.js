module.exports = {
  ROLES: {
    MAHASISWA: 'mahasiswa',
    MENTOR: 'mentor',
    ADMIN: 'admin',
  },
  COMPETENCY_WEIGHTS: {
    TES: 0.40,
    KUIS: 0.30,
    PORTOFOLIO: 0.30,
  },
  PORTFOLIO_BLEND_WEIGHTS: {
    SISTEM: 0.40,
    MENTOR: 0.60,
  },
  COMPETENCY_STATUS_THRESHOLDS: [
    { min: 85, max: 100, key: 'sangat_baik', label: 'Sangat baik' },
    { min: 70, max: 84.99, key: 'baik', label: 'Baik' },
    { min: 50, max: 69.99, key: 'berkembang', label: 'Berkembang' },
    { min: 0, max: 49.99, key: 'perlu_ditingkatkan', label: 'Perlu ditingkatkan' },
  ],
  DEFAULT_TARGET_SKOR: 75.0,
};
