import Link from "next/link";
import { DOMAINS, LEVELS, TOTAL_QUESTIONS } from "@/lib/domains";

export default function Home() {
  return (
    <main className="flex-1">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <span className="text-sm font-semibold tracking-wide text-slate-900">
            OT Maturity Assessment
          </span>
          <span className="text-xs text-slate-500">
            C2M2 v2.0 · IEC 62443 · NIST SP 800-82 R3
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 pt-16 pb-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
          Self-assessment
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">
          Ukur maturity keamanan OT pada 10 domain
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Jawab {TOTAL_QUESTIONS} pertanyaan tentang praktik keamanan pada aset operasional,
          lalu dapatkan skor per domain, radar diagram, dan laporan PDF yang bisa diunduh.
          Skor tiap domain dinyatakan dalam maturity level 0-5.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/assessment"
            className="inline-flex items-center rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900"
          >
            Mulai penilaian
          </Link>
          <span className="text-xs text-slate-500">
            {TOTAL_QUESTIONS} pertanyaan · sekitar 10 menit · jawaban tersimpan di browser Anda
          </span>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Sumbu radar
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DOMAINS.map((d, i) => (
            <div
              key={d.code}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 flex gap-3"
            >
              <span className="mt-0.5 text-xs font-mono text-slate-400 w-6">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {d.label} <span className="font-mono text-xs text-slate-400">({d.code})</span>
                </p>
                <p className="text-xs text-slate-500">{d.c2m2}</p>
                <p className="mt-1 text-xs text-slate-400">Rujukan: {d.fr}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Skala maturity
        </h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 w-16">Level</th>
                <th className="px-4 py-2">Nama</th>
                <th className="px-4 py-2">Ciri</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LEVELS.map((l) => (
                <tr key={l.value}>
                  <td className="px-4 py-2 font-mono text-slate-700">{l.value}</td>
                  <td className="px-4 py-2 font-medium text-slate-900">{l.name}</td>
                  <td className="px-4 py-2 text-slate-600">{l.hint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Skala mengacu pada DOE C2M2 v2.0 maturity indicator level (MIL 0-3) dan IEC 62443
          maturity level (ML 1-5). Hasil penilaian ini adalah self-assessment yang tidak
          diverifikasi bukti lapangan, bukan hasil asesmen sertifikasi C2M2 dan tidak
          menghitung security level IEC 62443-3-3 (SL-T/SL-C/SL-A).
        </p>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-6 text-xs text-slate-500">
          Disusun mengikuti struktur DOE C2M2 v2.0, dipetakan ke IEC 62443-2-1, 62443-3-2,
          62443-3-3, 62443-2-4, dan NIST SP 800-82 R3.
        </div>
      </footer>
    </main>
  );
}
