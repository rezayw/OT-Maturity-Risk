"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { DOMAINS } from "@/lib/domains";
import { GRADES } from "@/lib/theme";
import { emptyState, loadState, persist } from "@/lib/storage";
import type { AssessmentPayload } from "@/lib/scoring";

const META_FIELDS: {
  key: keyof AssessmentPayload["meta"];
  label: string;
  placeholder: string;
  type?: string;
}[] = [
  { key: "org", label: "Organisasi", placeholder: "Nama perusahaan / unit" },
  { key: "asset", label: "Aset atau area yang dinilai", placeholder: "Contoh: Central Processing Plant" },
  { key: "assessor", label: "Penilai", placeholder: "Nama penilai" },
  { key: "date", label: "Tanggal", placeholder: "", type: "date" },
];

export default function AssessmentClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startNew = searchParams.get("new") === "1";
  const [state, setState] = useState<AssessmentPayload>(emptyState);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (startNew) {
      const fresh = emptyState();
      setState(fresh);
      persist(fresh);
      router.replace("/assessment");
    } else {
      setState(loadState());
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNew]);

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

  const sidebar = (
    <nav>
      <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
        Langkah
      </p>
      <button
        onClick={() => go(0)}
        className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] transition ${
          step === 0 ? "bg-[#E8F1F1] font-medium text-[#0F5257]" : "text-[#52525B] hover:bg-[#F7F7F5]"
        }`}
      >
        Identitas penilaian
      </button>

      <p className="px-2 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
        Domain
      </p>
      <ul className="space-y-0.5">
        {DOMAINS.map((d, i) => {
          const done = domainDone(d.code);
          const active = step === i + 1;
          return (
            <li key={d.code}>
              <button
                onClick={() => go(i + 1)}
                title={d.label}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition ${
                  active ? "bg-[#E8F1F1] font-medium text-[#0F5257]" : "text-[#52525B] hover:bg-[#F7F7F5]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${done ? "bg-[#0F5257]" : "bg-[#D6D3D1]"}`}
                />
                <span className="flex-1 truncate">{d.label}</span>
                <span className="font-mono text-[10px] text-[#A8A29E]">{d.code}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 space-y-2 border-t border-[#F1F0EE] px-2.5 pt-4 text-[12px]">
        <Link
          href="/result"
          className="block text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#14181F]"
        >
          Lihat hasil
        </Link>
        <Link
          href="/dashboard"
          className="block text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#14181F]"
        >
          Dashboard
        </Link>
        <Link
          href="/?ref=assessment"
          className="block text-[#A8A29E] hover:text-[#14181F]"
        >
          Beranda
        </Link>
      </div>
    </nav>
  );

  const topRight = (
    <div className="flex items-center gap-3">
      <div className="hidden h-1 w-28 overflow-hidden rounded-full bg-[#F1F0EE] sm:block">
        <div
          className="h-full rounded-full bg-[#0F5257] transition-all"
          style={{ width: `${Math.round((answered / total) * 100)}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-[#71717A]">
        {answered}/{total}
      </span>
    </div>
  );

  return (
    <AppShell crumb={domain ? domain.label : "Identitas penilaian"} sidebar={sidebar} topRight={topRight}>
      {step === 0 && (
        <div className="rounded-xl border border-[#E7E5E4] bg-white">
          <div className="border-b border-[#F1F0EE] px-6 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
              Langkah 1 dari 11
            </p>
            <h1 className="mt-1.5 text-lg font-semibold">Identitas penilaian</h1>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Data ini dipakai pada sampul dan header laporan PDF.
            </p>
          </div>

          <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
            {META_FIELDS.map((f) => (
              <label key={f.key} className="block">
                <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                  {f.label}
                </span>
                <input
                  type={f.type ?? "text"}
                  value={state.meta[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => setMeta(f.key, e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E7E5E4] bg-white px-3 py-2 text-sm outline-none transition focus:border-[#0F5257]"
                />
              </label>
            ))}
          </div>

          <div className="border-t border-[#F1F0EE] px-6 py-4">
            <p className="text-[11px] leading-relaxed text-[#71717A]">
              Setiap praktik dinilai 0-5:{" "}
              {GRADES.map((g) => `${g.value} ${g.name}`).join(", ")}. Jawaban tersimpan otomatis di
              browser Anda dan baru dikirim ke server saat laporan diunduh.
            </p>
          </div>
        </div>
      )}

      {domain && (
        <div className="rounded-xl border border-[#E7E5E4] bg-white">
          <div className="border-b border-[#F1F0EE] px-6 py-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                Domain {step} dari {DOMAINS.length}
              </p>
              <span className="rounded border border-[#E7E5E4] px-2 py-0.5 font-mono text-[11px] text-[#52525B]">
                {domain.code}
              </span>
            </div>
            <h1 className="mt-1.5 text-lg font-semibold">{domain.label}</h1>
            <p className="mt-1 text-[11px] text-[#71717A]">
              {domain.c2m2} · rujukan {domain.fr}
            </p>
          </div>

          <div className="divide-y divide-[#F1F0EE]">
            {domain.questions.map((q) => (
              <div key={q.id} className="px-6 py-5">
                <p className="text-[13.5px] leading-relaxed text-[#14181F]">
                  <span className="mr-2 font-mono text-[11px] text-[#A8A29E]">{q.id}</span>
                  {q.text}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
                  {GRADES.map((g) => {
                    const active = state.answers[q.id] === g.value;
                    return (
                      <button
                        key={g.value}
                        type="button"
                        title={g.hint}
                        onClick={() => setAnswer(q.id, g.value)}
                        className={`rounded-md border px-2.5 py-2 text-left text-[11px] leading-tight transition ${
                          active ? "border-transparent text-white" : "text-[#52525B] hover:border-[#A8A29E]"
                        }`}
                        style={
                          active
                            ? { background: g.color }
                            : { borderColor: "#E7E5E4", background: "#FFFFFF" }
                        }
                      >
                        <span className="font-mono text-[11px] font-semibold">{g.value}</span>
                        <span className="mt-0.5 block">{g.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="no-print mt-6 flex items-center justify-between">
        <button
          onClick={() => go(Math.max(0, step - 1))}
          disabled={step === 0}
          className="rounded-md border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] text-[#52525B] transition hover:border-[#A8A29E] disabled:opacity-40"
        >
          Sebelumnya
        </button>
        {step < DOMAINS.length ? (
          <button
            onClick={() => go(step + 1)}
            disabled={!stepComplete}
            className="rounded-md bg-[#0F5257] px-5 py-2 text-[13px] font-medium text-white transition hover:bg-[#0B4145] disabled:opacity-40"
          >
            Lanjut
          </button>
        ) : (
          <button
            onClick={() => router.push("/result")}
            disabled={!stepComplete}
            className="rounded-md bg-[#0F5257] px-5 py-2 text-[13px] font-medium text-white transition hover:bg-[#0B4145] disabled:opacity-40"
          >
            Lihat hasil
          </button>
        )}
      </div>
    </AppShell>
  );
}
