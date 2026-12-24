# OT Maturity Assessment

Web app self assessment maturity keamanan OT (Operational Technology). Penilaian memakai 10 domain DOE C2M2 v2.0 yang dipetakan ke IEC 62443, NIST SP 800-82 R3, dan ISO/IEC 27001:2022. Output berupa skor per domain, radar diagram, dashboard tracking, dan laporan PDF yang bisa diunduh.

![Halaman depan OT Maturity Assessment](docs/screenshot-home.png)

## Fitur

- Kuesioner singkat sebelum mulai: identitas perusahaan, sektor, jumlah karyawan, jumlah site, peran, email, dan persetujuan pemrosesan data
- 40 pertanyaan, 4 praktik per domain, jawaban skala 0 sampai 5
- Radar diagram current vs target, sepuluh sumbu C2M2
- Catatan bukti pendukung per domain, bisa teks dan lampiran file
- Alur review: draft, kirim untuk review, setujui atau minta revisi, dengan audit trail
- Dashboard tracking: riwayat penilaian, radar terpilih, tren skor per aset, maturity per domain, ekspor dan impor JSON
- Laporan PDF 16 halaman: sampul, ringkasan eksekutif, radar, matriks penilaian, matriks praktik, tentang OT, analisis per domain, kesimpulan dan roadmap, metodologi, lampiran jawaban, lampiran riwayat aktivitas
- Font Arial, istilah teknis dipertahankan dalam bahasa Inggris

## Alur pemakaian

1. Buka halaman depan, klik Mulai penilaian
2. Isi kuesioner singkat dan centang persetujuan pemrosesan data
3. Jawab 40 butir pada 10 domain, opsional tambah catatan bukti dan lampiran file
4. Lihat hasil, ubah target bila perlu, lalu kirim untuk review
5. Reviewer isi nama dan catatan, lalu setujui atau minta revisi
6. Unduh laporan PDF, penilaian otomatis tersimpan di dashboard

## Aturan penilaian

- Skor praktik 0 Belum ada, 1 Initial, 2 Managed, 3 Defined, 4 Measured, 5 Optimizing
- Skor domain adalah rata-rata 4 praktik
- Level domain mengikuti praktik terendah pada domain tersebut, sesuai prinsip all or nothing C2M2
- Skor total adalah rata-rata 10 domain dengan bobot sama
- Kategori risiko mengikuti level maturity skor total: level 0 sampai 1 Tinggi, level 2 sampai 3 Sedang, level 4 sampai 5 Rendah
- Gap domain adalah target dikurangi level domain
- Horizon perbaikan: gap 1,5 atau lebih masuk 0 sampai 3 bulan, 0,75 sampai di bawah 1,5 masuk 3 sampai 6 bulan, di bawah 0,75 masuk 6 sampai 12 bulan
- Quick win adalah domain dengan gap positif 1 atau kurang

## Standar yang dirujuk

- DOE C2M2 v2.0, 10 domain dan maturity indicator level 0 sampai 3
- IEC 62443-2-1, 62443-3-2, 62443-3-3, 62443-2-3, 62443-2-4
- NIST SP 800-82 R3
- ISO/IEC 27001:2022 klausul 4 sampai 10 dan kontrol Annex A terkait

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

Build production:

```bash
npm run build
npm run start
```

## Deploy

Project ini berjalan di Vercel pada https://ot-maturity.vercel.app dengan framework preset Next.js. Tidak ada environment variable wajib. Data penilaian tersimpan di localStorage browser, file bukti tersimpan di IndexedDB.

## Struktur

- `app/page.tsx` halaman depan
- `app/start/page.tsx` dan `components/StartClient.tsx` kuesioner singkat dan persetujuan
- `app/assessment/page.tsx` dan `components/AssessmentClient.tsx` kuesioner 10 domain
- `app/result/page.tsx` dan `components/ResultClient.tsx` hasil, review, unduh PDF
- `app/dashboard/page.tsx` dan `components/DashboardClient.tsx` tracking dan riwayat
- `app/api/report/route.tsx` render PDF dengan `@react-pdf/renderer`
- `lib/domains.ts` 10 domain, 40 pertanyaan, rekomendasi per pertanyaan
- `lib/scoring.ts` skor domain, level, target, gap
- `lib/radar.ts` geometri radar untuk web dan PDF
- `lib/store.ts` riwayat penilaian di localStorage
- `lib/storage.ts` draft penilaian aktif
- `lib/idb.ts` penyimpanan file bukti di IndexedDB
- `lib/workflow.ts` alur review dan audit trail
- `lib/theme.ts` palet warna dan grading maturity 6 tingkat
- `lib/report/rules.ts` rule base laporan: verdict, kategori risiko, horizon, quick win, roadmap, materi tentang OT
- `lib/report/ReportDocument.tsx` layout laporan PDF
- `assets/fonts` font Arial untuk PDF
- `docs` gambar dokumentasi

## Screenshot

Dashboard tracking, riwayat penilaian, radar terpilih, tren skor per aset:

![Dashboard](docs/screenshot-dashboard.png)

Sampul laporan PDF:

![Sampul laporan](docs/screenshot-report.png)

## Catatan dan keterbatasan

- Penilaian bersifat self assessment, belum diverifikasi bukti lapangan
- Skor radar adalah rata-rata praktik dan bersifat heuristik untuk prioritas, bukan hasil asesmen sertifikasi C2M2
- Laporan tidak menghitung security level IEC 62443-3-3 (SL-T, SL-C, SL-A)
- Data penilaian dan lampiran bukti tersimpan di browser yang dipakai, belum tersinkron antar perangkat
- Review masih di browser yang sama, four eyes lintas perangkat butuh penyimpanan server
