"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/AppShell";
import RadarChart from "@/components/RadarChart";
import { DOMAINS } from "@/lib/domains";
import { GRADES, gradeOf } from "@/lib/theme";
import { computeScores, overallScore, levelIndex, levelName, fmt, type AssessmentPayload } from "@/lib/scoring";
import { emptyState, loadState, persist } from "@/lib/storage";
import { getAssessment, toPayload, upsertAssessment } from "@/lib/store";
import { approveAssessment, requestRevision, reviewColor, reviewLabel, submitForReview } from "@/lib/workflow";
import { getFile } from "@/lib/idb";

export default function ResultClient() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");
  const [state, setState] = useState<AssessmentPayload>(emptyState);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    let next = loadState();
    if (requestedId) {
      const record = getAssessment(requestedId);
      if (record) next = toPayload(record);
    }
    setState(next);
    setReady(true);
  }, [requestedId]);

  const missing = useMemo(() => {
    const ids = DOMAINS.flatMap((d) => d.questions.map((q) => q.id));
    return ids.filter((id) => typeof state.answers[id] !== "number");
  }, [state.answers]);

  useEffect(() => {
    if (!ready || missing.length > 0) return;
    const id = upsertAssessment(state);
    if (id !== state.id) {
      const next = { ...state, id };
      setState(next);
      persist(next);
    } else {
      persist(state);
    }
  }, [ready, missing.length, state]);

  const scores = useMemo(() => computeScores(state.answers, state.targets), [state.answers, state.targets]);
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
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#71717A]">
        Memuat hasil...
      </div>
    );
  }

  if (missing.length > 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-6">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-semibold">Penilaian belum lengkap</h1>
          <p className="mt-3 text-sm text-[#71717A]">
            Masih ada {missing.length} pertanyaan yang belum dijawab. Selesaikan dulu semua domain
            supaya radar bisa dihitung.
          </p>
          <Link
            href="/assessment"
            className="mt-7 inline-block rounded-md bg-[#0F5257] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B4145]"
          >
            Lanjutkan penilaian
          </Link>
        </div>
      </div>
    );
  }

  const sidebar = (
    <nav>
      <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
        Skor domain
      </p>
      <p className="px-2 pb-3 text-[10px] text-[#A8A29E]">titik warna = level maturity</p>
      <ul className="space-y-0.5">
        {scores.map((s) => {
          const g = gradeOf(Math.round(s.score));
          return (
            <li
              key={s.code}
              title={s.label}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-[#52525B]"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: g.color }} />
              <span className="flex-1 truncate">{s.label}</span>
              <span className="font-mono text-[11px] tabular-nums text-[#14181F]">
                {fmt(s.score)}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 space-y-2 border-t border-[#F1F0EE] px-2.5 pt-4 text-[12px]">
        <Link
          href="/dashboard"
          className="block text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#14181F]"
        >
          Dashboard
        </Link>
        <Link
          href="/"
          className="block text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#14181F]"
        >
          Beranda
        </Link>
      </div>
    </nav>
  );

  const gOverall = gradeOf(Math.round(overall));

  return (
    <AppShell
      crumb="Hasil"
      sidebar={sidebar}
      topRight={
        <Link
          href="/assessment"
          className="rounded-md border border-[#E7E5E4] bg-white px-3.5 py-1.5 text-[12px] text-[#52525B] transition hover:border-[#A8A29E]"
        >
          Ubah jawaban
        </Link>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B45309]">
            Hasil penilaian
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold">
            {state.meta.org || "Organisasi"}
            <span className="text-[#A8A29E]">, </span>
            {state.meta.asset || "Aset OT"}
          </h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Penilai {state.meta.assessor || "-"}
            {state.meta.role ? ` (${state.meta.role})` : ""}, {state.meta.date},{" "}
            <Link
              href="/dashboard"
              className="text-[#0F5257] underline decoration-[#C7DADB] underline-offset-2"
            >
              tersimpan di dashboard
            </Link>
          </p>
          <p className="mt-1 text-[11px] text-[#71717A]">
            {[
              state.meta.sector,
              state.meta.employees ? `${state.meta.employees} karyawan` : "",
              state.meta.sites,
              state.meta.email,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      </div>

      {(() => {
        const status = state.review?.status ?? "draft";
        const c = reviewColor(status);
        return (
          <div className="mt-6 rounded-xl border border-[#E7E5E4] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                  Status penilaian
                </p>
                <p className="mt-1 text-sm text-[#52525B]">
                  Draft diisi penilai, lalu dikirim ke reviewer untuk disetujui sebelum laporan dianggap final.
                </p>
              </div>
              <span className="rounded px-2 py-1 text-[11px] font-medium" style={{ color: c.color, background: c.bg }}>
                {reviewLabel(status)}
              </span>
            </div>

            {status === "draft" || status === "revision" ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setState(submitForReview(state))}
                  className="rounded-md bg-[#0F5257] px-4 py-2 text-[13px] font-medium text-white transition hover:bg-[#0B4145]"
                >
                  Kirim untuk review
                </button>
                {state.review?.comment ? (
                  <p className="text-[12px] text-[#B91C1C]">Catatan reviewer: {state.review.comment}</p>
                ) : null}
              </div>
            ) : null}

            {status === "submitted" ? (
              <div className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                      Nama reviewer
                    </span>
                    <input
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Nama pemeriksa"
                      className="mt-1 w-full rounded-md border border-[#E7E5E4] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#0F5257]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                      Catatan review (opsional)
                    </span>
                    <input
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Temuan atau syarat persetujuan"
                      className="mt-1 w-full rounded-md border border-[#E7E5E4] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#0F5257]"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={reviewerName.trim().length === 0}
                    onClick={() => setState(approveAssessment(state, reviewerName.trim(), reviewComment.trim()))}
                    className="rounded-md bg-[#0F5257] px-4 py-2 text-[13px] font-medium text-white transition hover:bg-[#0B4145] disabled:opacity-40"
                  >
                    Setujui
                  </button>
                  <button
                    disabled={reviewerName.trim().length === 0}
                    onClick={() => setState(requestRevision(state, reviewerName.trim(), reviewComment.trim()))}
                    className="rounded-md border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] text-[#B91C1C] transition hover:border-[#B91C1C] disabled:opacity-40"
                  >
                    Minta revisi
                  </button>
                </div>
                <p className="text-[11px] text-[#A8A29E]">
                  Review dilakukan di browser ini. Untuk four eyes nyata, penilaian perlu disimpan di server.
                </p>
              </div>
            ) : null}

            {status === "approved" ? (
              <p className="mt-3 text-[12.5px] text-[#52525B]">
                Disetujui oleh {state.review?.reviewer}
                {state.review?.reviewedAt ? ` pada ${state.review.reviewedAt.slice(0, 10)}` : ""}
                {state.review?.comment ? `, catatan: ${state.review.comment}` : ""}.
              </p>
            ) : null}

            {(state.audit ?? []).length > 0 ? (
              <div className="mt-4 border-t border-[#F1F0EE] pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                  Riwayat aktivitas
                </p>
                <ul className="mt-2 space-y-1">
                  {(state.audit ?? [])
                    .slice()
                    .reverse()
                    .slice(0, 6)
                    .map((ev, i) => (
                      <li key={i} className="text-[11.5px] text-[#71717A]">
                        {ev.at.slice(0, 16).replace("T", " ")} oleh {ev.by}: {ev.action}
                        {ev.detail ? `, ${ev.detail}` : ""}
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}
          </div>
        );
      })()}

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
            Skor total
          </p>
          <p className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold tabular-nums">{fmt(overall)}</span>
            <span className="text-sm text-[#A8A29E]">/ 5</span>
          </p>
          <p className="mt-1 text-xs" style={{ color: gOverall.color }}>
            {levelName(overall)}
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
            Domain terkuat
          </p>
          <p className="mt-1.5 text-[15px] font-medium">{strong.label}</p>
          <p className="mt-1 text-xs text-[#71717A]">
            {fmt(strong.score)} ({strong.level})
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
            Domain terlemah
          </p>
          <p className="mt-1.5 text-[15px] font-medium">{weak.label}</p>
          <p className="mt-1 text-xs text-[#71717A]">
            {fmt(weak.score)} ({weak.level})
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-[#E7E5E4] bg-white p-4">
          <div className="flex items-center justify-between px-2 pb-2">
            <p className="text-xs font-medium">Radar diagram</p>
            <div className="flex items-center gap-4 text-[11px] text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 bg-[#0F5257]" /> Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#B45309]" /> Target
              </span>
            </div>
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

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
            <p className="text-sm font-semibold">Tiga prioritas perbaikan</p>
            <ol className="mt-4 space-y-4">
              {priorities.map((p, i) => (
                <li key={p.code}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-medium">
                      <span className="mr-1.5 font-mono text-[11px] text-[#A8A29E]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {p.label}
                    </p>
                    <span className="shrink-0 font-mono text-[11px] text-[#71717A]">
                      {fmt(p.score)} → {p.target}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#71717A]">
                    {rekomendasiUtama(p.code)}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <button
            onClick={downloadPdf}
            disabled={busy}
            className="no-print w-full rounded-md bg-[#0F5257] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#0B4145] disabled:opacity-60"
          >
            {busy ? "Menyusun PDF..." : "Unduh laporan PDF"}
          </button>
          {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
          <p className="no-print text-[11px] leading-relaxed text-[#71717A]">
            PDF memuat ringkasan eksekutif, radar diagram, tabel skor, detail per domain,
            metodologi, dan lampiran jawaban.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="text-base font-semibold">Skor per domain</h2>
          <p className="text-[11px] text-[#71717A]">Target dapat diubah per domain</p>
        </div>
        <div className="mt-3 overflow-hidden rounded-xl border border-[#E7E5E4] bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E7E5E4] text-[10px] uppercase tracking-[0.12em] text-[#A8A29E]">
              <tr>
                <th className="px-5 py-2.5 font-medium">Domain</th>
                <th className="w-20 px-3 py-2.5 font-medium">Kode</th>
                <th className="w-20 px-3 py-2.5 font-medium">Skor</th>
                <th className="w-28 px-3 py-2.5 font-medium">Level</th>
                <th className="w-32 px-3 py-2.5 font-medium">Target</th>
                <th className="w-16 px-3 py-2.5 text-right font-medium">Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F0EE]">
              {scores.map((s) => {
                const g = gradeOf(s.levelIdx);
                return (
                  <tr key={s.code} className="transition hover:bg-[#FAFAF9]">
                    <td className="px-5 py-2.5">{s.label}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#71717A]">{s.code}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{fmt(s.score)}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className="inline-block rounded px-2 py-0.5 text-[11px]"
                        style={{ color: g.color, background: g.bg }}
                      >
                        {s.level}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <select
                        value={s.target}
                        onChange={(e) => setTarget(s.code, Number(e.target.value))}
                        className="no-print rounded border border-[#E7E5E4] bg-white px-2 py-1 text-[11px] text-[#52525B]"
                        aria-label={`Target ${s.label}`}
                      >
                        {GRADES.map((l) => (
                          <option key={l.value} value={l.value}>
                            {l.value} {l.name}
                          </option>
                        ))}
                      </select>
                      <span className="hidden print:inline">{s.target}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#71717A]">
                      {fmt(s.gap)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-[#71717A]">
          Skor domain adalah rata-rata jawaban 0 sampai 5. Level domain mengikuti praktik terendah
          pada domain tersebut sesuai prinsip all-or-nothing C2M2, dan gap dihitung dari level
          terhadap target. Angka ini heuristik untuk menentukan prioritas, bukan hasil asesmen
          sertifikasi C2M2 dan tidak menghitung security level IEC 62443-3-3.
        </p>
        {(() => {
          const ev = state.evidence ?? {};
          const codes = DOMAINS.filter((d) => (ev[d.code] ?? []).length > 0 || (state.notes?.[d.code] ?? "").length > 0);
          if (codes.length === 0) return null;
          async function download(id: string, name: string) {
            const blob = await getFile(id);
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = name;
            a.click();
            URL.revokeObjectURL(url);
          }
          return (
            <div className="mt-8">
              <h2 className="text-base font-semibold">Bukti pendukung</h2>
              <div className="mt-3 divide-y divide-[#F1F0EE] overflow-hidden rounded-xl border border-[#E7E5E4] bg-white">
                {codes.map((d) => (
                  <div key={d.code} className="px-5 py-3.5">
                    <p className="text-[12.5px] font-medium">{d.label}</p>
                    {(state.notes?.[d.code] ?? "").length > 0 && (
                      <p className="mt-1 text-[12px] leading-relaxed text-[#71717A]">{state.notes?.[d.code]}</p>
                    )}
                    {(ev[d.code] ?? []).length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {(ev[d.code] ?? []).map((item) => (
                          <li key={item.id} className="inline-flex items-center gap-2 rounded-md border border-[#E7E5E4] px-2.5 py-1 text-[11px] text-[#52525B]">
                            <span className="max-w-[220px] truncate" title={item.name}>{item.name}</span>
                            <button
                              onClick={() => download(item.id, item.name)}
                              className="text-[#0F5257] underline decoration-[#C7DADB] underline-offset-2"
                            >
                              Unduh
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

      </div>
    </AppShell>
  );
}

function rekomendasiUtama(code: string): string {
  const d = DOMAINS.find((x) => x.code === code);
  if (!d) return "";
  return d.questions[0].rec;
}
