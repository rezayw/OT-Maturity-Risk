export type LevelOption = {
  value: number;
  name: string;
  hint: string;
};

export const LEVELS: LevelOption[] = [
  { value: 0, name: "Belum ada", hint: "Praktik tidak dilakukan" },
  { value: 1, name: "Initial", hint: "Ad hoc, bergantung individu" },
  { value: 2, name: "Managed", hint: "Terdokumentasi, belum konsisten" },
  { value: 3, name: "Defined", hint: "Diterapkan konsisten di semua site/aset" },
  { value: 4, name: "Measured", hint: "Diukur dengan KPI, review berkala" },
  { value: 5, name: "Optimizing", hint: "Perbaikan berkelanjutan dan otomatis" },
];

export type Question = {
  id: string;
  text: string;
  rec: string;
};

export type Domain = {
  code: string;
  label: string;
  short: string;
  c2m2: string;
  fr: string;
  iso: string;
  questions: Question[];
};

export const DOMAINS: Domain[] = [
  {
    code: "CPM",
    label: "Manajemen Program",
    short: "Program",
    c2m2: "Cybersecurity Program Management",
    fr: "IEC 62443-2-1",
    iso: "ISO/IEC 27001 klausul 4, 5, 6, 9, 10 dan A.5.1",
    questions: [
      {
        id: "CPM1",
        text: "Kebijakan OT cybersecurity disetujui manajemen dan memiliki pemilik program yang jelas.",
        rec: "Tetapkan kebijakan OT cybersecurity yang ditandatangani manajemen, tunjuk pemilik program, dan cantumkan batas peran OT/IT di dalamnya.",
      },
      {
        id: "CPM2",
        text: "OT cybersecurity plan terdokumentasi, disetujui manajemen, dan didukung alokasi sumber daya serta budget.",
        rec: "Susun OT cybersecurity plan berbasis hasil risk assessment, lengkap dengan roadmap, kebutuhan budget, dan penanggung jawab.",
      },
      {
        id: "CPM3",
        text: "Kinerja program dilaporkan dan direview manajemen secara berkala dengan metrik yang terukur.",
        rec: "Tetapkan KPI program (misal patch coverage, aset terinventarisasi, alert tertindaklanjut) dan jadwalkan review manajemen minimal tiap kuartal.",
      },
      {
        id: "CPM4",
        text: "Program dievaluasi dan diperbaiki minimal setahun sekali melalui audit internal atau assessment ulang.",
        rec: "Jadwalkan audit internal OT cybersecurity tahunan dan tutup temuannya dalam register tindak lanjut.",
      },
    ],
  },
  {
    code: "RM",
    label: "Manajemen Risiko",
    short: "Risiko",
    c2m2: "Risk Management",
    fr: "IEC 62443-2-1",
    iso: "ISO/IEC 27001 klausul 6.1 dan A.5.7",
    questions: [
      {
        id: "RM1",
        text: "Risk register khusus OT memuat aset, ancaman, kerentanan, probabilitas, dan dampak termasuk dampak keselamatan (HSE).",
        rec: "Bangun risk register OT terpisah dari IT, dengan kolom aset, ancaman, kerentanan, dampak HSE/operasional, dan skor risiko.",
      },
      {
        id: "RM2",
        text: "Risk assessment OT dilakukan berkala dengan metode dan kriteria yang terdokumentasi.",
        rec: "Dokumentasikan metodologi risk assessment OT (misal selaras IEC 62443-3-2 atau C2M2), lalu jalankan berkala mengikuti perubahan aset.",
      },
      {
        id: "RM3",
        text: "Setiap risiko memiliki risk response yang jelas beserta pemilik risiko.",
        rec: "Tetapkan risk response per risiko (mitigasi/transfer/avoid/accept) dengan pemilik dan target penyelesaian, lalu lacak di register.",
      },
      {
        id: "RM4",
        text: "Risiko OT terintegrasi ke enterprise risk management korporat dan dilaporkan dalam forum yang sama.",
        rec: "Masukkan risiko OT ke proses ERM korporat agar mendapat perhatian manajemen setara risiko bisnis lain.",
      },
    ],
  },
  {
    code: "CA",
    label: "Arsitektur Cybersecurity",
    short: "Arsitektur",
    c2m2: "Cybersecurity Architecture",
    fr: "IEC 62443-3-2, FR5 RDF",
    iso: "ISO/IEC 27001 A.8.20, A.8.21, A.8.22",
    questions: [
      {
        id: "CA1",
        text: "Network diagram dan data flow OT terdokumentasi serta mutakhir minimal setahun sekali.",
        rec: "Perbarui network diagram dan data flow OT, lalu verifikasi terhadap kondisi lapangan setiap ada perubahan aset atau jaringan.",
      },
      {
        id: "CA2",
        text: "Segmentasi zone/conduit sesuai IEC 62443-3-2 diterapkan, termasuk DMZ antara IT dan OT.",
        rec: "Tentukan zone dan conduit berdasarkan IEC 62443-3-2, pindahkan akses dari IT ke OT lewat DMZ, dan buktikan dengan aturan firewall.",
      },
      {
        id: "CA3",
        text: "Desain defense in depth memisahkan kontrol kritis dari jalur akses lapangan, misalnya lewat jumphost.",
        rec: "Pisahkan jalur akses manajemen dari proses kontrol, gunakan jumphost/PAM untuk EWS, dan batasi akses langsung ke level lapangan.",
      },
      {
        id: "CA4",
        text: "Koneksi eksternal dan remote access (VPN, cellular modem, jalur vendor) dirancang, disetujui, dan diawasi.",
        rec: "Inventarisasi semua jalur remote access, terapkan whitelist dan approval, serta pantau setiap sesinya.",
      },
    ],
  },
  {
    code: "ACM",
    label: "Manajemen Aset & Konfigurasi",
    short: "Aset & Konfigurasi",
    c2m2: "Asset, Change, and Configuration Management",
    fr: "IEC 62443-2-1, FR3 SI",
    iso: "ISO/IEC 27001 A.5.9, A.5.10, A.8.9, A.8.32",
    questions: [
      {
        id: "ACM1",
        text: "Inventaris aset OT (hardware, software, firmware, data) lengkap, mutakhir, dan memiliki atribut kritikalitas.",
        rec: "Bangun inventaris aset OT berbasis rekonsiliasi aktif/pasif, tambahkan versi firmware, pemilik, dan dampak terhadap proses.",
      },
      {
        id: "ACM2",
        text: "Baseline konfigurasi keamanan perangkat OT terdokumentasi dan diterapkan.",
        rec: "Definisikan hardening baseline per kelas perangkat (PLC, RTU, HMI, switch) dan simpan sebagai konfigurasi acuan.",
      },
      {
        id: "ACM3",
        text: "Perubahan aset OT melalui proses manajemen perubahan (management of change) yang terdokumentasi.",
        rec: "Jalurkan semua perubahan (konfigurasi, firmware, penambahan jaringan) ke MOC dengan review keamanan dan otorisasi.",
      },
      {
        id: "ACM4",
        text: "Selisih konfigurasi terhadap baseline (configuration drift) dipantau dan direview.",
        rec: "Bandingkan konfigurasi secara berkala terhadap baseline dan tutup setiap selisih yang ditemukan.",
      },
    ],
  },
  {
    code: "IAM",
    label: "Manajemen Identitas & Akses",
    short: "Identitas & Akses",
    c2m2: "Identity and Access Management",
    fr: "FR1 IAC, FR2 UC",
    iso: "ISO/IEC 27001 A.5.15 sampai A.5.18 dan A.8.5",
    questions: [
      {
        id: "IAM1",
        text: "Akses ke sistem OT mengikuti prinsip least privilege dan direview berkala.",
        rec: "Review hak akses per peran, cabut akses berlebih, dan pisahkan peran operator, maintenance, dan admin di HMI/DCS.",
      },
      {
        id: "IAM2",
        text: "MFA diterapkan untuk remote access dan akses HMI/EWS yang kritis.",
        rec: "Terapkan MFA di jalur remote dan jumphost. Bila perangkat belum mendukung MFA, gunakan kontrol kompensasi seperti bastion dan session control.",
      },
      {
        id: "IAM3",
        text: "Akun default, shared account, dan kredensial hardcoded dikelola dan dikurangi.",
        rec: "Nonaktifkan atau ganti akun default, ganti password bersama dengan akun personal, dan pindahkan kredensial hardcoded ke mekanisme rotasi yang aman.",
      },
      {
        id: "IAM4",
        text: "Kontrol akses fisik ke ruang kontrol, panel, dan port konsol memadai dan tercatat.",
        rec: "Terapkan akses kartu/kunci, pencatatan kunjungan, dan proteksi port konsol perangkat lapangan.",
      },
    ],
  },
  {
    code: "TVM",
    label: "Ancaman & Kerentanan",
    short: "Kerentanan",
    c2m2: "Threat and Vulnerability Management",
    fr: "FR3 SI, IEC 62443-2-3",
    iso: "ISO/IEC 27001 A.8.8",
    questions: [
      {
        id: "TVM1",
        text: "Kerentanan pada aset OT diidentifikasi dengan metode yang aman untuk OT (passive scanning, vendor advisory).",
        rec: "Gunakan pemindaian pasif dan review advisory vendor, lalu catat kerentanan per aset yang tercatat di inventaris.",
      },
      {
        id: "TVM2",
        text: "Patch management memiliki prosedur resmi, jadwal, dan compensating control bila patch tidak dapat segera dipasang.",
        rec: "Susun prosedur patch OT dengan uji di lab dan jadwal window. Dokumentasikan compensating control seperti segmentasi dan deteksi untuk patch yang tertunda.",
      },
      {
        id: "TVM3",
        text: "Threat intelligence dan triase CVE/KEV dipakai untuk menentukan prioritas kerentanan OT.",
        rec: "Gunakan advisory ICS-CERT/CISA KEV dan threat intelligence untuk memprioritaskan, jangan hanya bergantung pada skor CVSS.",
      },
      {
        id: "TVM4",
        text: "Terdapat SLA remediasi kerentanan dan pelacakan sampai selesai.",
        rec: "Tetapkan SLA berdasarkan kritikalitas aset dan tingkat keparahan, lalu lacak setiap temuan sampai tervalidasi selesai.",
      },
    ],
  },
  {
    code: "SA",
    label: "Situational Awareness",
    short: "Situational Awareness",
    c2m2: "Situational Awareness",
    fr: "FR6 TRE",
    iso: "ISO/IEC 27001 A.8.15 dan A.8.16",
    questions: [
      {
        id: "SA1",
        text: "Log keamanan perangkat OT dikumpulkan terpusat (SIEM/SOC) dengan retensi yang memadai.",
        rec: "Kirim log firewall, switch, server HMI, dan aplikasi kontrol ke SIEM dengan retensi sesuai kebijakan.",
      },
      {
        id: "SA2",
        text: "Network monitoring atau IDS di OT terpasang dan alert-nya ditindaklanjuti.",
        rec: "Terapkan passive network monitoring di titik strategis zone OT, dengan proses triase alert dan eskalasi ke SOC.",
      },
      {
        id: "SA3",
        text: "Mekanisme deteksi anomali proses atau perilaku komunikasi tidak lazim berjalan.",
        rec: "Integrasikan telemetri proses dan log komunikasi ke deteksi anomali, mulai dari baseline perilaku normal.",
      },
      {
        id: "SA4",
        text: "Hasil pemantauan dianalisis dan dilaporkan berkala kepada pengelola OT dan manajemen.",
        rec: "Buat laporan berkala berisi tren alert, insiden, dan status kontrol, lalu distribusikan ke pengelola OT dan manajemen.",
      },
    ],
  },
  {
    code: "EIR",
    label: "Incident & Continuity",
    short: "Incident & Continuity",
    c2m2: "Event and Incident Response, Continuity of Operations",
    fr: "FR6 TRE, FR7 RA",
    iso: "ISO/IEC 27001 A.5.24 sampai A.5.30 dan A.8.13",
    questions: [
      {
        id: "EIR1",
        text: "Incident response plan khusus OT tersedia dan memuat peran, kontak, serta prosedur eskalasi.",
        rec: "Susun IR plan khusus OT yang memuat safe shutdown, peran, kontak internal/vendor, dan jalur eskalasi ke manajemen.",
      },
      {
        id: "EIR2",
        text: "IR plan diuji melalui tabletop exercise atau simulasi secara berkala.",
        rec: "Jalankan tabletop exercise tahunan yang melibatkan operator, OT engineer, IT, dan manajemen. Catat perbaikan ke dalam plan.",
      },
      {
        id: "EIR3",
        text: "Terdapat kesepakatan dengan pihak terkait (vendor, IT, facility) untuk menjaga operasi selama insiden.",
        rec: "Sepakati peran dan kontak dengan vendor, fungsi facility, dan tim IT, termasuk dukungan logging, backup, dan suku cadang.",
      },
      {
        id: "EIR4",
        text: "Backup konfigurasi dan data proses diuji restore dengan sasaran RTO/RPO yang jelas.",
        rec: "Uji restore backup konfigurasi PLC/RTU/HMI dan data histori, lalu tetapkan RTO/RPO per proses sesuai kebutuhan operasi.",
      },
    ],
  },
  {
    code: "EDM",
    label: "Rantai Pasok & Dependensi",
    short: "Rantai Pasok",
    c2m2: "Supply Chain and External Dependencies Management",
    fr: "IEC 62443-2-4",
    iso: "ISO/IEC 27001 A.5.19 sampai A.5.23",
    questions: [
      {
        id: "EDM1",
        text: "Pihak ketiga/vendor OT diinventarisasi dan dikategorikan berdasarkan kritikalitas.",
        rec: "Buat daftar vendor OT dengan kritikalitas aset, akses yang dimiliki, dan kontak insiden.",
      },
      {
        id: "EDM2",
        text: "Kontrak vendor memuat klausul keamanan mengacu IEC 62443-2-4 (pelaporan insiden, kewajiban patch).",
        rec: "Tambahkan klausul IEC 62443-2-4, SLA patch, kewajiban notifikasi insiden, dan hak audit ke kontrak vendor.",
      },
      {
        id: "EDM3",
        text: "Akses remote vendor dikendalikan ketat (jadwal, approval, monitoring).",
        rec: "Ubah akses vendor menjadi sesi terjadwal dengan approval, jumphost/PAM, dan monitoring penuh.",
      },
      {
        id: "EDM4",
        text: "Risiko pihak ketiga dikaji berkala dengan skor dan tindak lanjut tertulis.",
        rec: "Lakukan penilaian risiko pihak ketiga berkala (maturity, riwayat insiden, ketersediaan suku cadang) dan tuangkan tindak lanjutnya.",
      },
    ],
  },
  {
    code: "WM",
    label: "Manajemen Tenaga Kerja",
    short: "Workforce",
    c2m2: "Workforce Management",
    fr: "IEC 62443-2-1",
    iso: "ISO/IEC 27001 klausul 7.2 dan A.6.3",
    questions: [
      {
        id: "WM1",
        text: "Peran dan tanggung jawab OT security jelas dan terdokumentasi.",
        rec: "Dokumentasikan matriks RACI OT security, termasuk siapa yang berwenang menolak perubahan berisiko.",
      },
      {
        id: "WM2",
        text: "Pelatihan atau awareness berbasis peran diberikan berkala, terutama untuk operator dan teknisi lapangan.",
        rec: "Jalankan pelatihan berbasis peran (operator, maintenance, engineer) dengan materi ICS security dan skenario phishing/insider.",
      },
      {
        id: "WM3",
        text: "Kompetensi OT security (sertifikasi, jam pelatihan) dicatat dan direncanakan.",
        rec: "Catat kompetensi per peran dan susun rencana pengembangan seperti sertifikasi ICS/OT security.",
      },
      {
        id: "WM4",
        text: "Retensi staf dan suksesi peran kritis dikelola, dan budaya pelaporan didorong.",
        rec: "Susun rencana suksesi untuk peran kritis (OT admin, control engineer) dan buat jalur pelaporan anonim atau insentif.",
      },
    ],
  },
];

export const TOTAL_QUESTIONS = DOMAINS.reduce((n, d) => n + d.questions.length, 0);
