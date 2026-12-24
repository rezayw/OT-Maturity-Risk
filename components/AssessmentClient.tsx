"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DOMAINS, LEVELS } from "@/lib/domains";
import { emptyState, loadState, persist } from "@/lib/storage";
import type { AssessmentPayload } from "@/lib/scoring";

const META_FIELDS: { key: keyof AssessmentPayload["meta"]; label: string; placeholder: string; type?: string }[] = [
  { key: "org", label: "Organisasi", placeholder: "Nama perusahaan / unit" },
  { key: "asset", label: "Aset atau area yang dinilai", placeholder: "Contoh: Central Processing Plant" },
  { key: "assessor", label: "Penilai", placeholder: "Nama penilai" },
  { key: "date", label: "Tanggal", placeholder: "", type: "date" },
];

export default function AssessmentClient() {
  const router = useRouter();
  const [state, setState] = useState<AssessmentPayload>(emptyState);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) persist(state);
  }, [state, ready]);

  const domain = step > 0 ? DOMAINS[step - 1] : null;

  const stepComplete = useMemo(() => {
    if (step === 0) {
      return state.meta.org.trim().length > 0 && state.meta.asset.trim().length > 0;
    }
    if (!domain) return false;
    return domain.questions.every((q) => typeof state.answers[q.id] === "number");
  }, [step, domain, state]);

  const domainDone = (code: string) => {
    const d = DOMAINS.find((x) => x.code === code);
    if (!d) return false;
    return d.questions.every((q) => typeof state.answers[q.id] === "number");
  };

  const answered = Object.keys(state.answers).length;
  const total = DOMAINS.reduce((n, d) => n + d.questions.length, 0);

  function setMeta(key: keyof AssessmentPayload["meta"], value: string) {
    setState((s) => ({ ...s, meta: { ...s.meta, [key]: value } }));
  }

  function setAnswer(id: string, value: number) {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
  }

  function go(next: number) {
    setStep(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="flex-1">
      <header className="border-b border-slate-200 bg-white no-print">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-slate-900">
            OT Maturity Assessment
          </Link>
          <span className="text-xs text-slate-500">
            {answered}/{total} terjawab
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="no-print">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Domain
          </p>
          <ol className="space-y-1">
            <li>
              <button
                onClick={() => go(0)}
                className={`w-full text-left rounded-md px-3 py-2 text-sm ${
                  step === 0 ? "bg-blue-50 text-blue-900 font-medium" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Identitas penilaian
              </button>
            </li>
            {DOMAINS.map((d, i) => (
              <li key={d.code}>
                <button
                  onClick={() => go(i + 1)}
                  className={`w-full text-left rounded-md px-3 py-2 text-sm flex items-center justify-between gap-2 ${
                    step === i + 1
                      ? "bg-blue-50 text-blue-900 font-medium"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="truncate">{d.label}</span>
                  <span
                    className={`text-xs font-mono ${
                      domainDone(d.code) ? "text-emerald-600" : "text-slate-300"
                    }`}
                  >
                    {d.code}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <section>
          {step === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h1 className="text-xl font-semibold text-slate-900">Identitas penilaian</h1>
              <p className="mt-1 text-sm text-slate-500">
                Data ini dipakai pada sampul dan header laporan PDF.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {META_FIELDS.map((f) => (
                  <label key={f.key} className="block">
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {f.label}
                    </span>
                    <input
                      type={f.type ?? "text"}
                      value={state.meta[f.key]}
                      placeholder={f.placeholder}
                      onChange={(e) => setMeta(f.key, e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-700"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-6 rounded-md bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
                Setiap praktik dinilai 0-5: {LEVELS.map((l) => `${l.value} ${l.name}`).join(", ")}.
                Jawaban tersimpan otomatis di browser, tidak dikirim ke server sampai Anda
                mengunduh laporan.
              </div>
            </div>
          )}

          {domain && (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-6 py-4">
                <p className="text-xs font-mono text-slate-400">
                  Domain {step} dari {DOMAINS.length} · {domain.code}
                </p>
                <h1 className="mt-1 text-xl font-semibold text-slate-900">{domain.label}</h1>
                <p className="mt-1 text-xs text-slate-500">
                  {domain.c2m2} · rujukan {domain.fr}
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {domain.questions.map((q, qi) => (
                  <div key={q.id} className="px-6 py-5">
                    <p className="text-sm text-slate-800">
                      <span className="mr-2 font-mono text-xs text-slate-400">{q.id}</span>
                      {q.text}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                      {LEVELS.map((l) => {
                        const active = state.answers[q.id] === l.value;
                        return (
                          <button
                            key={l.value}
                            type="button"
                            title={l.hint}
                            onClick={() => setAnswer(q.id, l.value)}
                            className={`rounded-md border px-2 py-2 text-left text-xs leading-tight transition ${
                              active
                                ? "border-blue-700 bg-blue-700 text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                            }`}
                          >
                            <span className="font-mono font-semibold">{l.value}</span>
                            <span className="block">{l.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between no-print">
            <button
              onClick={() => go(Math.max(0, step - 1))}
              disabled={step === 0}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            {step < DOMAINS.length ? (
              <button
                onClick={() => go(step + 1)}
                disabled={!stepComplete}
                className="rounded-lg bg-blue-800 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                Lanjut
              </button>
            ) : (
              <button
                onClick={() => router.push("/result")}
                disabled={!stepComplete}
                className="rounded-lg bg-blue-800 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                Lihat hasil
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
