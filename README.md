# OT Maturity Assessment

Web app self-assessment maturity keamanan OT (Operational Technology) berbasis 10 domain DOE C2M2 v2.0, dipetakan ke IEC 62443 (2-1, 3-2, 3-3, 2-4) dan NIST SP 800-82 R3. Output: skor per domain, radar diagram (current vs target), dan laporan PDF yang bisa diunduh.

Bahasa antarmuka Indonesia; istilah teknis (OT cybersecurity, zone/conduit, patch management, dsb.) dipertahankan dalam bahasa Inggris.

## Isi

- 10 sumbu radar = 10 domain C2M2 v2.0 (CPM, RM, CA, ACM, IAM, TVM, SA, EIR, EDM, WM)
- 40 pertanyaan, 4 per domain, jawaban skala 0-5 (Belum ada s.d. Optimizing)
- Target per domain bisa diubah di halaman hasil (default 3 Defined)
- PDF server-side, radar digambar vector (bukan screenshot)

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

## Struktur

- `app/page.tsx` — landing
- `app/start/page.tsx` + `components/StartClient.tsx` — kuesioner singkat (identitas, sektor, jumlah karyawan, jumlah site, peran, email) + persetujuan pemrosesan data sebelum masuk penilaian
- `app/dashboard/page.tsx` + `components/DashboardClient.tsx` — tracking: riwayat penilaian, radar terpilih, tren skor per aset, maturity per domain
- `app/assessment/page.tsx` + `components/AssessmentClient.tsx` — kuesioner 10 domain; mengarahkan ke `/start` bila identitas atau persetujuan belum diisi
- `app/result/page.tsx` + `components/ResultClient.tsx` — hasil, radar web, unduh PDF; `?id=` membuka record dari riwayat
- `app/api/report/route.tsx` — render PDF via `@react-pdf/renderer`
- `lib/domains.ts` — 10 domain, 40 pertanyaan, rekomendasi per pertanyaan
- `lib/scoring.ts` — skor domain, level, target
- `lib/radar.ts` — geometri radar (dipakai versi web dan PDF)
- `lib/store.ts` — riwayat penilaian di localStorage (`otm-history-v1`)
- `lib/idb.ts` — penyimpanan file bukti di IndexedDB
- `lib/workflow.ts` — alur review: submit, setujui, minta revisi, audit trail
- `lib/theme.ts` — palet warna dan grading maturity 6 tingkat
- `lib/report/rules.ts` — rule base laporan: band verdict, kategori risiko, horizon gap, komentar domain, quick win, roadmap, materi Tentang OT
- `lib/report/ReportDocument.tsx` — layout laporan PDF (13 halaman: sampul, ringkasan eksekutif, radar, sebaran, tentang OT, analisis domain, kesimpulan, metodologi, lampiran)

## Catatan metodologi

Skor domain adalah rata-rata 4 praktik (0-5). C2M2 MIL bersifat all-or-nothing, sehingga angka ini heuristik untuk prioritas, bukan hasil asesmen sertifikasi C2M2 dan tidak menghitung security level IEC 62443-3-3 (SL-T/SL-C/SL-A).
