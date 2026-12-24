import Link from "next/link";
import RadarChart from "@/components/RadarChart";
import { DOMAINS, TOTAL_QUESTIONS } from "@/lib/domains";
import { GRADES } from "@/lib/theme";

const SAMPLE = [
  { code: "CPM", short: "Program", score: 2.5, target: 3 },
  { code: "RM", short: "Risiko", score: 2.25, target: 3 },
  { code: "CA", short: "Arsitektur", score: 3, target: 3 },
  { code: "ACM", short: "Aset & Konfigurasi", score: 2.5, target: 3 },
  { code: "IAM", short: "Identitas & Akses", score: 2.5, target: 3 },
  { code: "TVM", short: "Kerentanan", score: 1.75, target: 3 },
  { code: "SA", short: "Situational Awareness", score: 1.75, target: 3 },
  { code: "EIR", short: "Incident & Continuity", score: 2, target: 3 },
  { code: "EDM", short: "Rantai Pasok", score: 2, target: 3 },
  { code: "WM", short: "Workforce", score: 2.5, target: 3 },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#14181F]">
      <header className="sticky top-0 z-10 border-b border-[#E7E5E4] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#0F5257] text-[11px] font-bold text-white">
              OT
            </span>
            <span className="text-sm font-semibold tracking-tight">OT Maturity</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-[#71717A] sm:flex">
            <a href="#domain" className="hover:text-[#14181F]">
              Domain
            </a>
            <a href="#metodologi" className="hover:text-[#14181F]">
              Metodologi
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="hidden rounded-md border border-[#E7E5E4] px-3.5 py-2 text-sm text-[#52525B] transition hover:border-[#A8A29E] sm:inline-block"
            >
              Dashboard
            </Link>
            <Link
              href="/start?new=1"
              className="rounded-md bg-[#0F5257] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0B4145]"
            >
              Mulai penilaian
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-14 px-6 pb-16 pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-24">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            OT Security Self-Assessment
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.08] lg:text-[44px]">
            Ukur maturity keamanan OT pada 10 domain
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#52525B]">
            Jawab {TOTAL_QUESTIONS} pertanyaan tentang praktik keamanan aset operasional, lalu
            dapatkan skor per domain, radar diagram, dan laporan PDF yang bisa diunduh. Setiap
            skor dinyatakan sebagai maturity level 0 sampai 5 terhadap target yang Anda tetapkan.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/start?new=1"
              className="rounded-md bg-[#0F5257] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#0B4145]"
            >
              Mulai penilaian
            </Link>
            <a
              href="#domain"
              className="text-sm text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#14181F]"
            >
              Lihat apa yang dinilai
            </a>
          </div>
          <p className="mt-4 max-w-md text-[12px] leading-relaxed text-[#71717A]">
            Dimulai dengan kuesioner singkat (nama perusahaan, sektor, jumlah karyawan, jumlah
            site) dan persetujuan pemrosesan data sebelum masuk ke penilaian.
          </p>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-[#E7E5E4] pt-6">
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#71717A]">Domain</dt>
              <dd className="mt-1 text-xl font-semibold">10</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#71717A]">Pertanyaan</dt>
              <dd className="mt-1 text-xl font-semibold">{TOTAL_QUESTIONS}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#71717A]">Skala</dt>
              <dd className="mt-1 text-xl font-semibold">0 sampai 5</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-medium text-[#14181F]">Radar diagram</p>
            <p className="text-[11px] text-[#71717A]">Ilustrasi</p>
          </div>
          <RadarChart data={SAMPLE} />
          <div className="mt-1 flex items-center justify-center gap-6 border-t border-[#F1F0EE] pt-4 text-[11px] text-[#71717A]">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-0.5 w-5 bg-[#0F5257]" /> Current
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#B45309]" /> Target
            </span>
          </div>
        </div>
      </section>

      <section id="domain" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-14">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71717A]">
              Sumbu radar
            </h2>
            <p className="mt-2 text-2xl font-semibold">
              Sepuluh domain DOE C2M2 v2.0, dipetakan ke IEC 62443 dan ISO/IEC 27001:2022
            </p>
          </div>
        </div>

        <div className="mt-8 divide-y divide-[#F1F0EE] overflow-hidden rounded-xl border border-[#E7E5E4] bg-white">
          {DOMAINS.map((d, i) => (
            <div key={d.code} className="grid grid-cols-[40px_1fr_auto] items-start gap-4 px-5 py-4 sm:grid-cols-[40px_1.1fr_1fr_auto]">
              <span className="pt-0.5 font-mono text-xs text-[#A8A29E]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-sm font-medium">{d.label}</p>
                <p className="mt-0.5 text-xs text-[#71717A] sm:hidden">{d.c2m2}</p>
              </div>
              <p className="hidden text-xs text-[#71717A] sm:block sm:pt-0.5">{d.c2m2}</p>
              <span className="rounded border border-[#E7E5E4] px-2 py-0.5 font-mono text-[11px] text-[#52525B]">
                {d.code}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section id="metodologi" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-16 pt-10">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71717A]">
          Metodologi
        </h2>
        <p className="mt-2 text-2xl font-semibold">Tiga langkah, satu skala yang eksplisit</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "01",
              t: "Isi identitas",
              d: "Organisasi, aset atau area yang dinilai, penilai, dan tanggal.",
            },
            {
              n: "02",
              t: "Jawab 40 butir",
              d: "Empat praktik per domain. Setiap praktik dinilai 0 sampai 5 sesuai kondisi lapangan.",
            },
            {
              n: "03",
              t: "Unduh laporan",
              d: "Ringkasan eksekutif, radar, tabel skor, temuan, dan rekomendasi dalam PDF.",
            },
          ].map((s) => (
            <div key={s.n} className="rounded-xl border border-[#E7E5E4] bg-white p-5">
              <span className="font-mono text-xs text-[#A8A29E]">{s.n}</span>
              <p className="mt-2 text-sm font-semibold">{s.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#71717A]">{s.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-[#E7E5E4] bg-white p-6">
          <p className="text-sm font-semibold">Skala maturity</p>
          <div className="mt-4 grid grid-cols-6 overflow-hidden rounded-full" style={{ height: 8 }}>
            {GRADES.map((g) => (
              <span key={g.value} style={{ background: g.color }} />
            ))}
          </div>
          <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {GRADES.map((g) => (
              <div key={g.value} className="flex gap-3">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: g.color }} />
                <div>
                  <p className="text-xs font-medium">
                    <span className="font-mono text-[#71717A]">{g.value}</span> {g.name}
                  </p>
                  <p className="text-[11px] text-[#71717A]">{g.hint}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-[#F1F0EE] pt-4 text-[11px] leading-relaxed text-[#71717A]">
            Skala mengacu DOE C2M2 v2.0 maturity indicator level (MIL 0-3) dan IEC 62443 maturity
            level (ML 1-5). Hasil penilaian ini self-assessment, tidak diverifikasi bukti lapangan,
            bukan hasil asesmen sertifikasi C2M2, dan tidak menghitung security level IEC 62443-3-3
            (SL-T/SL-C/SL-A).
          </p>
        </div>
      </section>

      <section id="dashboard" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-16">
        <div className="rounded-xl border border-[#E7E5E4] bg-white p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71717A]">
                Dashboard
              </h2>
              <p className="mt-2 text-2xl font-semibold">Pantau maturity dari waktu ke waktu</p>
              <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-[#52525B]">
                Setiap penilaian yang selesai tersimpan otomatis di dashboard: riwayat per aset,
                radar diagram yang bisa dipilih, tren skor total, dan maturity per domain terhadap
                target. Cocok untuk melihat dampak perbaikan pada periode berikutnya.
              </p>
              <Link
                href="/dashboard"
                className="mt-6 inline-block rounded-md bg-[#0F5257] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0B4145]"
              >
                Buka dashboard
              </Link>
            </div>
            <ul className="space-y-4 border-t border-[#F1F0EE] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                ["Riwayat penilaian", "Setiap aset atau periode punya catatan sendiri, bisa dibuka dan dihapus."],
                ["Tren skor total", "Grafik garis antar penilaian untuk melihat kenaikan atau penurunan."],
                ["Maturity per domain", "Bar horizontal 10 domain dengan penanda target dan warna grade."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
                  <div>
                    <p className="text-[13px] font-medium">{t}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#71717A]">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E7E5E4] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-xs text-[#71717A] sm:flex-row sm:items-center sm:justify-between">
          <span>OT Maturity Assessment</span>
          <span>DOE C2M2 v2.0, IEC 62443-2-1, 3-2, 3-3, 2-4, NIST SP 800-82 R3, ISO/IEC 27001:2022</span>
        </div>
      </footer>
    </div>
  );
}
