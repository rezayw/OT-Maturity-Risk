import { DOMAINS, type Domain } from "@/lib/domains";
import { levelIndex, type AssessmentPayload, type DomainScore } from "@/lib/scoring";
import { GRADES } from "@/lib/theme";

export type Band = {
  index: number;
  title: string;
  condition: string;
  implication: string;
  focus: string;
};

const BANDS: Band[] = [
  {
    index: 0,
    title: "Program OT security belum terbentuk",
    condition:
      "Praktik keamanan OT belum dijalankan. Tidak ada kebijakan, pemilik program, maupun proses yang dapat ditelusuri.",
    implication:
      "Pada kondisi ini paparan risiko berada di titik tertinggi. Gangguan operasi, perubahan proses tanpa otorisasi, dan akses tidak sah ke perangkat lapangan sangat mungkin terjadi tanpa terdeteksi.",
    focus:
      "Fokus 6 sampai 12 bulan pertama adalah membentuk dasar: inventaris aset OT, pemilik program, kebijakan minimum, dan pemetaan jaringan.",
  },
  {
    index: 1,
    title: "Praktik masih ad hoc",
    condition:
      "Sebagian praktik sudah dilakukan, tetapi bergantung pada individu tertentu dan belum terdokumentasi.",
    implication:
      "Konsistensi belum dapat dibuktikan. Pengetahuan berpindah hanya lewat orang, sehingga perilaku keamanan berubah ketika personel berganti atau saat terjadi tekanan operasi.",
    focus:
      "Fokus 6 sampai 12 bulan adalah mendokumentasikan praktik yang sudah berjalan, menetapkan pemilik per domain, dan menutup celah dengan selisih terbesar terhadap target.",
  },
  {
    index: 2,
    title: "Dasar mulai terbentuk, belum konsisten",
    condition:
      "Praktik keamanan OT sudah terdokumentasi, tetapi penerapannya belum konsisten di seluruh aset dan site.",
    implication:
      "Celah pada level ini umumnya muncul dari konfigurasi yang berbeda antar aset, patch yang tertunda, dan visibilitas terbatas terhadap aktivitas jaringan OT.",
    focus:
      "Fokus 6 sampai 12 bulan adalah menyeragamkan baseline konfigurasi, menutup domain dengan gap terbesar, dan mulai mengukur hasil dengan KPI sederhana.",
  },
  {
    index: 3,
    title: "Praktik utama sudah diterapkan",
    condition:
      "Praktik inti keamanan OT diterapkan konsisten di seluruh aset dan site yang dinilai.",
    implication:
      "Risiko residual sebagian besar berasal dari pengukuran dan bukti pelaksanaan yang belum rapi, sehingga perbaikan sulit dipertanggungjawabkan ke manajemen.",
    focus:
      "Fokus 6 sampai 12 bulan adalah menetapkan KPI per domain, bukti pelaksanaan yang dapat diaudit, dan menguji kesiapan insiden secara berkala.",
  },
  {
    index: 4,
    title: "Program terukur, perlu penguatan",
    condition:
      "Praktik sudah diukur dengan KPI dan direview berkala di seluruh domain utama.",
    implication:
      "Risiko residual rendah. Peluang perbaikan ada pada otomatisasi kontrol, integrasi pengukuran ke pelaporan manajemen, dan pengujian skenario insiden yang lebih realistis.",
    focus:
      "Fokus 6 sampai 12 bulan adalah otomatisasi kontrol, pengayaan threat intelligence, dan pengujian kontinjensi yang melibatkan operasi.",
  },
  {
    index: 5,
    title: "Program berada pada tahap optimasi",
    condition:
      "Praktik sudah diukur, direview, dan diperbaiki secara berkelanjutan dengan dukungan otomatisasi.",
    implication:
      "Risiko residual dapat diterima. Perhatian utama adalah menjaga konsistensi saat ada perubahan aset, teknologi, dan personel.",
    focus:
      "Fokus berikutnya adalah menjaga program tetap mutakhir: pengujian berkala, pemantauan ancaman baru, dan regenerasi kompetensi.",
  },
];

export function bandFor(score: number): Band {
  return BANDS[Math.max(0, Math.min(5, levelIndex(score)))];
}

export type RiskRating = { label: string; color: string; bg: string; basis: string };

export function riskRating(overall: number, belowTarget: number): RiskRating {
  const lvl = levelIndex(overall);
  if (lvl <= 1) {
    return {
      label: "Tinggi",
      color: "#B91C1C",
      bg: "#FEF2F2",
      basis: `level maturity ${levelNameFromIndex(lvl)} pada skor total ${overall.toFixed(2)}, ${belowTarget} dari 10 domain di bawah target`,
    };
  }
  if (lvl <= 3) {
    return {
      label: "Sedang",
      color: "#B45309",
      bg: "#FDF4E8",
      basis: `level maturity ${levelNameFromIndex(lvl)} pada skor total ${overall.toFixed(2)}, ${belowTarget} dari 10 domain di bawah target`,
    };
  }
  return {
    label: "Rendah",
    color: "#0F766E",
    bg: "#E8F1F1",
    basis: `level maturity ${levelNameFromIndex(lvl)} pada skor total ${overall.toFixed(2)}, ${belowTarget} dari 10 domain di bawah target`,
  };
}

export function levelNameFromIndex(i: number): string {
  return GRADES[Math.max(0, Math.min(5, i))].name;
}

export function horizonForGap(gap: number): { label: string; color: string; bg: string } {
  if (gap >= 1.5) return { label: "0 sampai 3 bulan", color: "#B91C1C", bg: "#FEF2F2" };
  if (gap >= 0.75) return { label: "3 sampai 6 bulan", color: "#B45309", bg: "#FDF4E8" };
  if (gap > 0) return { label: "6 sampai 12 bulan", color: "#A16207", bg: "#FEFCE8" };
  return { label: "Jaga", color: "#0F766E", bg: "#E8F1F1" };
}

export function domainComment(levelIdx: number): string {
  switch (levelIdx) {
    case 0:
      return "Belum ada praktik yang berjalan. Perlu penetapan dasar: kebijakan, pemilik, dan proses.";
    case 1:
      return "Praktik masih ad hoc dan bergantung pada individu tertentu. Konsistensi belum dapat dibuktikan.";
    case 2:
      return "Praktik sudah terdokumentasi, tetapi penerapannya belum konsisten antar aset atau site.";
    case 3:
      return "Praktik sudah diterapkan konsisten. Nilai tambah berikutnya ada pada pengukuran dan bukti pelaksanaan.";
    case 4:
      return "Praktik sudah diukur dan direview berkala. Fokus berikutnya pada otomatisasi dan perbaikan berkelanjutan.";
    default:
      return "Praktik sudah berada pada tahap optimasi berkelanjutan.";
  }
}

export type Analysis = {
  band: Band;
  risk: RiskRating;
  strongest: DomainScore;
  weakest: DomainScore;
  maxGap: DomainScore;
  belowTarget: DomainScore[];
  lowDomains: DomainScore[];
  midDomains: DomainScore[];
  highDomains: DomainScore[];
  priorities: DomainScore[];
  quickWins: DomainScore[];
  execParagraphs: string[];
  conclusionParagraphs: string[];
  roadmap: { domain: DomainScore; horizon: { label: string; color: string; bg: string }; action: string }[];
};

export function analyse(state: AssessmentPayload, scores: DomainScore[], overall: number): Analysis {
  const sorted = [...scores].sort((a, b) => a.score - b.score);
  const belowTarget = scores.filter((s) => s.gap > 0);
  const lowDomains = scores.filter((s) => s.levelIdx <= 1);
  const midDomains = scores.filter((s) => s.levelIdx >= 2 && s.levelIdx <= 3);
  const highDomains = scores.filter((s) => s.levelIdx >= 4);
  const band = bandFor(overall);
  const risk = riskRating(overall, belowTarget.length);
  const strongest = [...scores].sort((a, b) => b.score - a.score)[0];
  const weakest = sorted[0];
  const maxGap = scores.reduce((a, b) => (b.gap > a.gap ? b : a), scores[0]);
  const priorities = [...scores].sort((a, b) => (b.gap - a.gap) || (a.score - b.score)).slice(0, 3);
  const quickWins = scores
    .filter((s) => s.gap > 0 && s.gap <= 1)
    .sort((a, b) => a.gap - b.gap);

  const domainByCode = (code: string) => DOMAINS.find((d) => d.code === code) as Domain;
  const fmt = (n: number) => n.toFixed(2).replace(/\.00$/, "");

  const execParagraphs = [
    `Penilaian ini mengukur maturity keamanan OT pada ${state.meta.asset || "aset yang dinilai"} milik ${
      state.meta.org || "organisasi"
    } menggunakan 10 domain DOE C2M2 v2.0. Skor total ${fmt(overall)} dari 5 dengan level ${
      scores.length ? levelNameOf(overall) : "-"
    }.`,
    `${band.condition} ${band.implication}`,
    `Dari 10 domain, ${lowDomains.length} domain berada pada level 0 atau 1, ${midDomains.length} domain pada level 2 atau 3, dan ${highDomains.length} domain sudah mencapai level 4 ke atas. Domain terkuat adalah ${strongest.label} (skor ${fmt(
      strongest.score,
    )}, level ${strongest.level}), domain terlemah adalah ${weakest.label} (skor ${fmt(weakest.score)}, level ${weakest.level}). Skor domain adalah rata-rata 4 praktik, sedangkan level domain mengikuti praktik terendah sesuai prinsip all-or-nothing C2M2.`,
    maxGap.gap > 0
      ? `Sebanyak ${belowTarget.length} dari 10 domain masih di bawah target, dengan gap terbesar pada ${
          maxGap.label
        } sebesar ${fmt(maxGap.gap)}. Berdasarkan aturan penilaian, risiko maturity dikategorikan ${
          risk.label
        } (${risk.basis}).`
      : `Semua domain sudah mencapai target yang ditetapkan. Berdasarkan aturan penilaian, risiko maturity dikategorikan ${risk.label}.`,
  ];

  const conclusionParagraphs = [
    `Berdasarkan hasil di atas, program keamanan OT pada ${state.meta.asset || "aset yang dinilai"} berada pada level ${
      scores.length ? levelNameOf(overall) : "-"
    } dengan kategori risiko ${risk.label}. ${band.condition}`,
    `Perbaikan tidak perlu dimulai dari seluruh domain sekaligus. Tiga domain dengan gap terbesar terhadap target, yaitu ${priorities
      .map((p) => `${p.label} (gap ${fmt(p.gap)})`)
      .join(", ")}, memberikan pengurangan risiko terbesar bila ditangani lebih dulu.`,
    quickWins.length > 0
      ? `Terdapat ${quickWins.length} domain dengan gap 1 atau kurang terhadap target, yaitu ${quickWins
          .map((q) => q.label)
          .join(", ")}. Domain ini dapat ditutup dalam satu kuartal dan dipakai sebagai bukti kemajuan awal ke manajemen.`
      : "Tidak ada domain dengan gap kecil terhadap target, sehingga perbaikan perlu direncanakan dalam beberapa tahap sesuai horizon waktu pada tabel roadmap.",
    `Evaluasi ulang disarankan dalam 6 bulan dengan kuesioner yang sama, agar delta skor per domain dapat dibandingkan pada dashboard dan laporan berikutnya.`,
  ];

  const roadmap = [...scores]
    .sort((a, b) => b.gap - a.gap)
    .map((s) => {
      const domain = domainByCode(s.code);
      const gapQuestion =
        domain.questions.find((q) => (state.answers[q.id] ?? 0) < Math.round(s.target)) ??
        domain.questions[0];
      return { domain: s, horizon: horizonForGap(s.gap), action: gapQuestion.rec };
    });

  return {
    band,
    risk,
    strongest,
    weakest,
    maxGap,
    belowTarget,
    lowDomains,
    midDomains,
    highDomains,
    priorities,
    quickWins,
    execParagraphs,
    conclusionParagraphs,
    roadmap,
  };
}

function levelNameOf(score: number): string {
  const names = ["Belum ada", "Initial", "Managed", "Defined", "Measured", "Optimizing"];
  return names[Math.max(0, Math.min(5, levelIndex(score)))];
}

export function gradeColors(levelIdx: number) {
  const g = GRADES[Math.max(0, Math.min(5, levelIdx))];
  return { color: g.color, bg: g.bg, name: g.name };
}

export const OT_KNOWLEDGE = {
  intro:
    "Operational Technology (OT) adalah perangkat dan sistem yang memantau serta mengendalikan proses fisik, seperti PLC, RTU, DCS, HMI, safety instrumented system, dan jaringan lapangan. Industrial Control System (ICS) adalah istilah yang mencakup OT beserta sistem pendukungnya. Berbeda dengan IT yang berorientasi pada kerahasiaan data, OT berorientasi pada ketersediaan dan keselamatan proses.",
  comparison: [
    ["Tujuan utama", "Ketersediaan proses dan keselamatan", "Kerahasiaan, integritas, ketersediaan data"],
    ["Dampak gangguan", "Produksi berhenti, risiko keselamatan, dampak lingkungan", "Layanan bisnis terganggu"],
    ["Siklus hidup perangkat", "10 sampai 25 tahun, sering tanpa dukungan vendor", "3 sampai 5 tahun, pembaruan rutin"],
    ["Protokol", "Protokol industri yang dirancang untuk keandalan, bukan keamanan", "Protokol berlapis keamanan standar"],
    ["Perubahan", "Dibatasi jendela produksi dan management of change", "Dapat dilakukan lebih sering"],
  ],
  weaknesses: [
    ["Code Quality", "Salah satu penyebab utama kelemahan ICS. Cacat koding atau desain pada software dan firmware membuka akses tidak sah, gangguan operasi, atau kerusakan integritas sistem. Dipetakan ke domain ACM dan TVM."],
    ["Information Disclosure", "Komunikasi protokol industri tanpa enkripsi, layanan manajemen tanpa perlindungan, kredensial terekspos, dan berbagi data operasional yang terlalu terbuka. Dipetakan ke CA dan IAM."],
    ["Least Privilege Violation", "Layanan berjalan dengan hak berlebih, izin pengguna terlalu luas, akun bersama, dan eskalasi hak tidak semestinya. Dipetakan ke IAM dan ACM."],
    ["Network Design", "Tidak ada segmentasi, pemisahan IT dan OT lemah, perlindungan batas jaringan minim, dan arsitektur jaringan datar. Dipetakan ke CA."],
    ["Network Protocol Implementations", "Autentikasi lemah atau tidak ada, integritas pesan tidak terlindungi, enkripsi tidak memadai, asumsi kepercayaan yang salah pada desain protokol. Dipetakan ke CA dan TVM."],
    ["Patch Management", "Sistem operasi, aplikasi, atau firmware tidak ditambal, perangkat end-of-life, pengujian patch tidak memadai, dan remediasi tertunda. Dipetakan ke TVM dan ACM."],
    ["System and Network Configurations", "Port dan layanan terbuka tanpa batas, konfigurasi firewall atau ACL tidak aman, layanan tidak perlu aktif, konfigurasi default, monitoring dan logging minim. Dipetakan ke ACM, SA, dan CA."],
    ["Vulnerable Web Services", "Directory traversal, kontrol akses tidak tepat, SQL injection, XSS, SSRF, dan kesalahan konfigurasi keamanan pada layanan web di lingkungan OT. Dipetakan ke TVM."],
    ["Weak Authentication", "Tanpa autentikasi, kredensial default, kebijakan sandi lemah, transmisi cleartext, penyimpanan kredensial tidak aman, dan tanpa MFA. Dipetakan ke IAM."],
  ],
  why:
    "Kelemahan di atas relevan karena perangkat OT sering tidak dapat ditambal cepat, berada di lokasi terpencil, dan terhubung ke jaringan korporat. Penilaian maturity memetakan kesiapan kontrol pada sepuluh domain C2M2, lalu dipetakan silang ke IEC 62443 dan NIST SP 800-82 R3 sebagai rujukan praktik.",
};
