"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { DOMAINS } from "@/lib/domains";
import { GRADES } from "@/lib/theme";
import { emptyState, loadState, persist } from "@/lib/storage";
import { deleteFile, putFile } from "@/lib/idb";
import type { AssessmentPayload, EvidenceItem } from "@/lib/scoring";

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
      router.replace("/start?new=1");
      return;
    }
    const draft = loadState();
    if (!draft.meta.org || !draft.meta.consent) {
      router.replace("/start");
      return;
    }
    setState(draft);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNew]);

  useEffect(() => {
    if (ready) persist(state);
  }, [state, ready]);

  const domain = DOMAINS[step];

  const stepComplete = useMemo(
    () => domain.questions.every((q) => typeof state.answers[q.id] === "number"),
    [domain, state],
  );

  const domainDone = (code: string) => {
    const d = DOMAINS.find((x) => x.code === code);
    if (!d) return false;
    return d.questions.every((q) => typeof state.answers[q.id] === "number");
  };

  const answered = Object.keys(state.answers).length;
  const total = DOMAINS.reduce((n, d) => n + d.questions.length, 0);

  function setAnswer(id: string, value: number) {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
  }

  function setNote(code: string, value: string) {
    setState((s) => ({ ...s, notes: { ...(s.notes ?? {}), [code]: value } }));
  }

  async function onFiles(code: string, files: FileList | null) {
    if (!files || files.length === 0) return;
    const items: EvidenceItem[] = [];
    for (const f of Array.from(files)) {
      if (f.size > 5 * 1024 * 1024) continue;
      const id = `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      try {
        await putFile(id, f);
      } catch {
        continue;
      }
      items.push({
        id,
        name: f.name,
        size: f.size,
        type: f.type || "application/octet-stream",
        addedAt: new Date().toISOString(),
      });
    }
    if (items.length === 0) return;
    setState((s) => ({
      ...s,
      evidence: { ...(s.evidence ?? {}), [code]: [...((s.evidence ?? {})[code] ?? []), ...items] },
    }));
  }

  async function removeFile(code: string, id: string) {
    try {
      await deleteFile(id);
    } catch {
      // file sudah tidak ada di browser
    }
    setState((s) => ({
      ...s,
      evidence: {
        ...(s.evidence ?? {}),
        [code]: ((s.evidence ?? {})[code] ?? []).filter((x) => x.id !== id),
      },
    }));
  }

  function go(next: number) {
    setStep(Math.max(0, Math.min(DOMAINS.length - 1, next)));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const sidebar = (
    <nav>
      <div className="mb-4 rounded-md border border-[#F1F0EE] px-2.5 py-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
          Identitas
        </p>
        <p className="mt-1 truncate text-[12.5px] font-medium" title={state.meta.org}>
          {state.meta.org || "Belum diisi"}
        </p>
        <p className="truncate text-[11px] text-[#71717A]" title={state.meta.asset}>
          {state.meta.asset}
        </p>
        <Link
          href="/start"
          className="mt-1.5 inline-block text-[11px] text-[#0F5257] underline decoration-[#C7DADB] underline-offset-2"
        >
          Ubah identitas
        </Link>
      </div>

      <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
        Domain
      </p>
      <ul className="space-y-0.5">
        {DOMAINS.map((d, i) => {
          const done = domainDone(d.code);
          const active = step === i;
          return (
            <li key={d.code}>
              <button
                onClick={() => go(i)}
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
        <Link href="/" className="block text-[#A8A29E] hover:text-[#14181F]">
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

  if (!ready) {
    return (
      <AppShell crumb="Kuesioner" sidebar={<div />} topRight={null}>
        <p className="text-sm text-[#71717A]">Memuat...</p>
      </AppShell>
    );
  }

  return (
    <AppShell crumb={domain.label} sidebar={sidebar} topRight={topRight}>
      <div className="rounded-xl border border-[#E7E5E4] bg-white">
        <div className="border-b border-[#F1F0EE] px-6 py-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
              Domain {step + 1} dari {DOMAINS.length}
            </p>
            <span className="rounded border border-[#E7E5E4] px-2 py-0.5 font-mono text-[11px] text-[#52525B]">
              {domain.code}
            </span>
          </div>
          <h1 className="mt-1.5 text-lg font-semibold">{domain.label}</h1>
          <p className="mt-1 text-[11px] text-[#71717A]">
            {domain.c2m2}, rujukan {domain.fr}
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

        <div className="border-t border-[#F1F0EE] px-6 py-5">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
              Catatan bukti pendukung (opsional)
            </span>
            <p className="mt-1 text-[11px] leading-relaxed text-[#71717A]">
              Sebutkan dokumen, nomor kebijakan, nama file, atau tanggal yang menguatkan jawaban domain ini.
              Catatan ikut tercetak pada laporan PDF.
            </p>
            <textarea
              rows={2}
              value={state.notes?.[domain.code] ?? ""}
              onChange={(e) => setNote(domain.code, e.target.value)}
              placeholder="Contoh: network diagram v3 2026, dokumen MOC-014, tiket patch 1182"
              className="mt-2 w-full rounded-md border border-[#E7E5E4] bg-white px-3 py-2 text-[13px] outline-none transition focus:border-[#0F5257]"
            />
          </label>

          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                Lampiran bukti (opsional)
              </span>
              <label className="cursor-pointer rounded-md border border-[#E7E5E4] bg-white px-3 py-1.5 text-[12px] text-[#52525B] transition hover:border-[#A8A29E]">
                Tambah file
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    onFiles(domain.code, e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <p className="mt-1 text-[11px] text-[#71717A]">
              File disimpan di browser ini (IndexedDB), maksimal 5 MB per file. Nama file ikut tercetak di
              laporan PDF sebagai bukti pendukung.
            </p>
            {((state.evidence ?? {})[domain.code] ?? []).length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2">
                {((state.evidence ?? {})[domain.code] ?? []).map((ev) => (
                  <li
                    key={ev.id}
                    className="inline-flex items-center gap-2 rounded-md border border-[#E7E5E4] bg-[#FAFAF9] px-2.5 py-1 text-[11px] text-[#52525B]"
                  >
                    <span className="max-w-[220px] truncate" title={ev.name}>
                      {ev.name}
                    </span>
                    <span className="text-[#A8A29E]">{Math.max(1, Math.round(ev.size / 1024))} KB</span>
                    <button
                      type="button"
                      onClick={() => removeFile(domain.code, ev.id)}
                      className="text-[#A8A29E] hover:text-[#B91C1C]"
                      aria-label={`Hapus ${ev.name}`}
                    >
                      x
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="no-print mt-6 flex items-center justify-between">
        <button
          onClick={() => go(step - 1)}
          disabled={step === 0}
          className="rounded-md border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] text-[#52525B] transition hover:border-[#A8A29E] disabled:opacity-40"
        >
          Sebelumnya
        </button>
        {step < DOMAINS.length - 1 ? (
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
