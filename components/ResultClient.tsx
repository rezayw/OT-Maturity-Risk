"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import RadarChart from "@/components/RadarChart";
import { DOMAINS, LEVELS } from "@/lib/domains";
import { computeScores, overallScore, levelName, fmt, type AssessmentPayload } from "@/lib/scoring";
import { emptyState, loadState, persist } from "@/lib/storage";

export default function ResultClient() {
  const [state, setState] = useState<AssessmentPayload>(emptyState);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setState(loadState());
    setReady(true);
  }, []);

  const missing = useMemo(() => {
    const ids = DOMAINS.flatMap((d) => d.questions.map((q) => q.id));
    return ids.filter((id) => typeof state.answers[id] !== "number");
  }, [state.answers]);

  const scores = useMemo(
    () => computeScores(state.answers, state.targets),
    [state.answers, state.targets],
  );
  const overall = useMemo(() => overallScore(scores), [scores]);

  const strong = useMemo(() => [...scores].sort((a, b) => b.score - a.score)[0], [scores]);
  const weak = useMemo(() => [...scores].sort((a, b) => a.score - b.score)[0], [scores]);
  const priorities = useMemo(() => [...scores].sort((a, b) => a.score - b.score).slice(0, 3), [scores]);

  function setTarget(code: string, value: number) {
    setState((s) => {
      const next = { ...s, targets: { ...s.targets, [code]: value } };
      persist(next);
      return next;
    });
  }

  async function downloadPdf() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Gagal membuat laporan (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const org = (state.meta.org || "ot-maturity").replace(/[^a-zA-Z0-9-]+/g, "-").toLowerCase();
      a.href = url;
      a.download = `ot-maturity-report-${org}-${state.meta.date || "draft"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membuat laporan");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return <main className="flex-1 px-6 py-16 text-sm text-slate-500">Memuat hasil...</main>;
  }

  if (missing.length > 0) {
    return (
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Penilaian belum lengkap</h1>
          <p className="mt-3 text-sm text-slate-600">
            Masih ada {missing.length} pertanyaan yang belum dijawab. Selesaikan dulu semua
            domain supaya radar bisa dihitung.
          </p>
          <Link
            href="/assessment"
            className="mt-8 inline-block rounded-lg bg-blue-800 px-5 py-2 text-sm font-semibold text-white"
          >
            Lanjutkan penilaian
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <header className="border-b border-slate-200 bg-white no-print">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-slate-900">
            OT Maturity Assessment
          </Link>
          <Link href="/assessment" className="text-sm text-slate-500 hover:text-slate-800">
            Ubah jawaban
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
          Hasil penilaian
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          {state.meta.org || "Organisasi"} — {state.meta.asset || "Aset OT"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Penilai {state.meta.assessor || "-"} · {state.meta.date}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Skor total</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">
              {fmt(overall)}
              <span className="text-base font-normal text-slate-400"> / 5</span>
            </p>
            <p className="mt-1 text-sm text-slate-600">{levelName(overall)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Domain terkuat</p>
            <p className="mt-1 text-base font-semibold text-slate-900">{strong.label}</p>
            <p className="mt-1 text-sm text-slate-600">
              {fmt(strong.score)} · {strong.level}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Domain terlemah</p>
            <p className="mt-1 text-base font-semibold text-slate-900">{weak.label}</p>
            <p className="mt-1 text-sm text-slate-600">
              {fmt(weak.score)} · {weak.level}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-5 px-2 pt-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-0.5 w-5 bg-blue-800" /> Current
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-amber-500" /> Target
              </span>
            </div>
            <RadarChart
              data={scores.map((s) => ({
                code: s.code,
                short: s.short,
                score: s.score,
                target: s.target,
              }))}
            />
          </div>

          <div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-900">Tiga prioritas perbaikan</p>
              <ol className="mt-3 space-y-3">
                {priorities.map((p, i) => (
                  <li key={p.code} className="text-sm">
                    <span className="font-mono text-xs text-slate-400">{i + 1}.</span>{" "}
                    <span className="font-medium text-slate-900">{p.label}</span>
                    <span className="ml-1 text-xs text-slate-500">
                      {fmt(p.score)} → target {p.target}
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {rekomendasiUtama(p.code)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <button
              onClick={downloadPdf}
              disabled={busy}
              className="mt-4 w-full rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60 no-print"
            >
              {busy ? "Menyusun PDF..." : "Unduh laporan PDF"}
            </button>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
            <p className="mt-2 text-xs leading-relaxed text-slate-500 no-print">
              PDF memuat ringkasan eksekutif, radar diagram, tabel skor, detail per domain,
              metodologi, dan lampiran jawaban.
            </p>
          </div>
        </div>

        <h2 className="mt-10 text-base font-semibold text-slate-900">Skor per domain</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2">Domain</th>
                <th className="px-4 py-2 w-20">Kode</th>
                <th className="px-4 py-2 w-20">Skor</th>
                <th className="px-4 py-2 w-32">Level</th>
                <th className="px-4 py-2 w-24">Target</th>
                <th className="px-4 py-2 w-16">Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scores.map((s) => (
                <tr key={s.code}>
                  <td className="px-4 py-2 text-slate-900">{s.label}</td>
                  <td className="px-4 py-2 font-mono text-xs text-slate-500">{s.code}</td>
                  <td className="px-4 py-2 font-mono text-slate-900">{fmt(s.score)}</td>
                  <td className="px-4 py-2 text-slate-600">{s.level}</td>
                  <td className="px-4 py-2">
                    <select
                      value={s.target}
                      onChange={(e) => setTarget(s.code, Number(e.target.value))}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs no-print"
                      aria-label={`Target ${s.label}`}
                    >
                      {LEVELS.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.value} {l.name}
                        </option>
                      ))}
                    </select>
                    <span className="hidden print:inline">{s.target}</span>
                  </td>
                  <td className="px-4 py-2 font-mono text-slate-600">{s.gap ? fmt(s.gap) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Skor domain adalah rata-rata jawaban (0-5) pada domain tersebut. Angka ini heuristik
          untuk menentukan prioritas, bukan hasil asesmen sertifikasi C2M2 dan tidak menghitung
          security level IEC 62443-3-3.
        </p>
      </div>
    </main>
  );
}

function rekomendasiUtama(code: string): string {
  const d = DOMAINS.find((x) => x.code === code);
  if (!d) return "";
  return d.questions[0].rec;
}
