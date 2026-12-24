"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import RadarChart from "@/components/RadarChart";
import TrendChart from "@/components/TrendChart";
import { computeScores, overallScore, levelName, levelIndex, fmt, type DomainScore } from "@/lib/scoring";
import { gradeOf } from "@/lib/theme";
import { HISTORY_KEY, loadHistory, saveHistory, deleteAssessment, formatDate, type SavedAssessment } from "@/lib/store";
import { STORAGE_KEY } from "@/lib/storage";

type Row = SavedAssessment & {
  scores: DomainScore[];
  overall: number;
  level: string;
};

export default function DashboardClient() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function hydrate() {
    const list = loadHistory()
      .map((h) => {
        const scores = computeScores(h.answers, h.targets);
        const overall = overallScore(scores);
        return { ...h, scores, overall, level: levelName(overall) };
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    setRows(list);
    setSelectedId((prev) => (prev && list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
  }

  useEffect(() => {
    hydrate();
  }, []);

  const chronological = useMemo(
    () =>
      [...(rows ?? [])].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
    [rows],
  );

  const selected = (rows ?? []).find((r) => r.id === selectedId) ?? null;
  const assetKey = (r: Row) => `${r.meta.org}|${r.meta.asset}`;
  const assetHistory = selected
    ? chronological.filter((r) => assetKey(r) === assetKey(selected))
    : [];
  const selIdx = selected ? assetHistory.findIndex((r) => r.id === selected.id) : -1;
  const prevSame = selIdx > 0 ? assetHistory[selIdx - 1] : null;
  const delta = selected && prevSame ? selected.overall - prevSame.overall : null;

  function exportData() {
    const blob = new Blob(
      [JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), assessments: loadHistory() }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ot-maturity-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importData(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming: SavedAssessment[] = Array.isArray(parsed) ? parsed : parsed.assessments ?? [];
        const map = new Map(loadHistory().map((x) => [x.id, x]));
        for (const r of incoming) {
          if (r && typeof r.id === "string" && r.meta && r.answers) map.set(r.id, r);
        }
        saveHistory([...map.values()]);
        hydrate();
      } catch {
        window.alert("File JSON tidak bisa dibaca");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function clearAll() {
    if (!window.confirm("Hapus semua riwayat penilaian dan draft di browser ini?")) return;
    window.localStorage.removeItem(HISTORY_KEY);
    window.localStorage.removeItem(STORAGE_KEY);
    setSelectedId(null);
    hydrate();
  }

  function remove(id: string, label: string) {
    if (typeof window !== "undefined" && !window.confirm(`Hapus penilaian "${label}"?`)) return;
    deleteAssessment(id);
    hydrate();
  }

  const sidebar = (
    <nav>
      <Link
        href="/start?new=1"
        className="mb-5 flex w-full items-center justify-center rounded-md bg-[#0F5257] px-3 py-2 text-[13px] font-medium text-white transition hover:bg-[#0B4145]"
      >
        Penilaian baru
      </Link>
      <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
        Riwayat penilaian
      </p>
      {(rows ?? []).length === 0 ? (
        <p className="px-2 text-[12px] text-[#A8A29E]">Belum ada penilaian tersimpan.</p>
      ) : (
        <ul className="space-y-0.5">
          {(rows ?? []).map((r) => {
            const active = r.id === selectedId;
            return (
              <li key={r.id}>
                <button
                  onClick={() => setSelectedId(r.id)}
                  title={`${r.meta.org}, ${r.meta.asset}`}
                  className={`w-full rounded-md px-2.5 py-2 text-left transition ${
                    active ? "bg-[#E8F1F1]" : "hover:bg-[#F7F7F5]"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={`truncate text-[13px] ${
                        active ? "font-medium text-[#0F5257]" : "text-[#52525B]"
                      }`}
                    >
                      {r.meta.asset || r.meta.org || "Tanpa nama"}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#14181F]">
                      {fmt(r.overall)}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#A8A29E]">
                    {r.meta.org}, {formatDate(r.createdAt)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-5 border-t border-[#F1F0EE] px-2.5 pt-4 text-[12px]">
        <Link
          href="/"
          className="text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 hover:text-[#14181F]"
        >
          Beranda
        </Link>
      </div>
    </nav>
  );

  const topRight = (
    <Link
      href="/start?new=1"
      className="rounded-md border border-[#E7E5E4] bg-white px-3.5 py-1.5 text-[12px] text-[#52525B] transition hover:border-[#A8A29E]"
    >
      Penilaian baru
    </Link>
  );

  if (rows === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#71717A]">
        Memuat dashboard...
      </div>
    );
  }

  return (
    <AppShell crumb="Dashboard" sidebar={sidebar} topRight={topRight}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B45309]">
        Dashboard
      </p>
      <h1 className="mt-1.5 text-2xl font-semibold">Tracking maturity OT</h1>
      <p className="mt-1 text-xs text-[#71717A]">
        Riwayat penilaian, radar, dan tren skor. Tersimpan di browser ini.
      </p>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[#D6D3D1] bg-white px-6 py-14 text-center">
          <p className="text-sm font-medium">Belum ada penilaian</p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#71717A]">
            Selesaikan satu penilaian untuk mulai melacak maturity. Radar, skor per domain, dan
            tren antar waktu akan muncul di halaman ini.
          </p>
          <Link
            href="/start?new=1"
            className="mt-6 inline-block rounded-md bg-[#0F5257] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B4145]"
          >
            Mulai penilaian
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                Skor terpilih
              </p>
              <p className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tabular-nums">{fmt(selected!.overall)}</span>
                <span className="text-sm text-[#A8A29E]">/ 5</span>
              </p>
              <p className="mt-1 text-xs" style={{ color: gradeOf(levelIndex(selected!.overall)).color }}>
                {selected!.level}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                Perubahan vs periode sebelumnya
              </p>
              <p className="mt-1.5 text-3xl font-semibold tabular-nums">
                {delta === null ? "belum ada" : `${delta > 0 ? "+" : ""}${delta.toFixed(2)}`}
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                {prevSame
                  ? `${formatDate(prevSame.createdAt)}: ${fmt(prevSame.overall)} → ${fmt(selected!.overall)}`
                  : "Belum ada pembanding untuk aset ini"}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                Penilaian aset ini
              </p>
              <p className="mt-1.5 text-3xl font-semibold tabular-nums">{assetHistory.length}</p>
              <p className="mt-1 text-xs text-[#71717A]">dari {rows.length} penilaian tersimpan</p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_300px]">
            <div className="rounded-xl border border-[#E7E5E4] bg-white p-4">
              <div className="flex items-center justify-between px-2 pb-2">
                <div>
                  <p className="text-xs font-medium">Radar diagram</p>
                  <p className="mt-0.5 text-[11px] text-[#71717A]">
                    {selected?.meta.org}, {selected?.meta.asset}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-[#71717A]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-0.5 w-4 bg-[#0F5257]" /> Current
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#B45309]" /> Target
                  </span>
                </div>
              </div>
              {selected && (
                <RadarChart
                  data={selected.scores.map((s) => ({
                    code: s.code,
                    short: s.short,
                    score: s.score,
                    target: s.target,
                  }))}
                />
              )}
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
                <p className="text-sm font-semibold">Ringkasan</p>
                <dl className="mt-4 space-y-3 text-[12.5px]">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[#71717A]">Aset / area</dt>
                    <dd className="text-right font-medium">{selected?.meta.asset || "tidak ada"}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[#71717A]">Tanggal</dt>
                    <dd>{selected ? formatDate(selected.createdAt) : "tidak ada"}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[#71717A]">Domain di bawah target</dt>
                    <dd>
                      {selected ? selected.scores.filter((s) => s.gap > 0).length : 0} dari 10
                    </dd>
                  </div>
                </dl>
                {selected && (
                  <div className="mt-5 space-y-2 text-[13px]">
                    <Link
                      href={`/result?id=${selected.id}`}
                      className="block rounded-md bg-[#0F5257] px-3 py-2 text-center font-medium text-white hover:bg-[#0B4145]"
                    >
                      Buka hasil
                    </Link>
                    <Link
                      href="/start?new=1"
                      className="block rounded-md border border-[#E7E5E4] px-3 py-2 text-center text-[#52525B] hover:border-[#A8A29E]"
                    >
                      Penilaian baru
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {selected && (
            <div className="mt-4 rounded-xl border border-[#E7E5E4] bg-white p-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Tren skor total</p>
                  <p className="mt-0.5 text-[11px] text-[#71717A]">
                    {selected.meta.asset || selected.meta.org}, {assetHistory.length} penilaian
                  </p>
                </div>
                <p className="text-[11px] text-[#71717A]">skor total 0 sampai 5 per periode</p>
              </div>
              <div className="mt-2">
                <TrendChart
                  points={assetHistory.map((r) => ({
                    label: formatDate(r.createdAt).replace(/\s\d{4}$/, ""),
                    value: r.overall,
                  }))}
                />
              </div>
            </div>
          )}

          {selected && (
            <div className="mt-4 rounded-xl border border-[#E7E5E4] bg-white p-5">
              <div className="flex items-end justify-between">
                <p className="text-sm font-semibold">Maturity per domain</p>
                <p className="text-[11px] text-[#71717A]">skala 0 sampai 5, penanda copper = target</p>
              </div>
              <div className="mt-5 space-y-3">
                {selected.scores.map((s) => {
                  const g = gradeOf(s.levelIdx);
                  return (
                    <div key={s.code} className="grid grid-cols-[1fr_28px_92px] items-center gap-3 sm:grid-cols-[220px_1fr_40px_96px]">
                      <span className="truncate text-[12.5px] text-[#14181F]" title={s.label}>
                        {s.label}
                      </span>
                      <div className="relative col-span-2 hidden h-3 sm:col-span-1 sm:block">
                        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-[#F1F0EE]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${(s.score / 5) * 100}%`, background: g.color }}
                          />
                        </div>
                        <span
                          title={`target ${s.target}`}
                          className="absolute top-0 h-3 w-[3px] -translate-x-1/2 rounded-sm bg-[#B45309] ring-2 ring-white"
                          style={{ left: `${(s.target / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-right font-mono text-[12px] tabular-nums">{fmt(s.score)}</span>
                      <span
                        className="justify-self-end rounded px-2 py-0.5 text-[11px]"
                        style={{ color: g.color, background: g.bg }}
                      >
                        {s.level}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Riwayat penilaian</h2>
              <div className="flex items-center gap-2 text-[12px]">
                <button
                  onClick={exportData}
                  className="rounded-md border border-[#E7E5E4] bg-white px-3 py-1.5 text-[#52525B] transition hover:border-[#A8A29E]"
                >
                  Ekspor JSON
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="rounded-md border border-[#E7E5E4] bg-white px-3 py-1.5 text-[#52525B] transition hover:border-[#A8A29E]"
                >
                  Impor JSON
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={importData}
                />
                <button
                  onClick={clearAll}
                  className="px-1 py-1.5 text-[#A8A29E] transition hover:text-[#B91C1C]"
                >
                  Hapus semua data
                </button>
              </div>
            </div>
            <div className="mt-3 overflow-x-auto rounded-xl border border-[#E7E5E4] bg-white">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead className="border-b border-[#E7E5E4] text-[10px] uppercase tracking-[0.12em] text-[#A8A29E]">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Tanggal</th>
                    <th className="px-3 py-2.5 font-medium">Organisasi</th>
                    <th className="px-3 py-2.5 font-medium">Aset / area</th>
                    <th className="px-3 py-2.5 font-medium">Skor</th>
                    <th className="px-3 py-2.5 font-medium">Level</th>
                    <th className="px-5 py-2.5 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F0EE]">
                  {rows.map((r) => {
                    const g = gradeOf(levelIndex(r.overall));
                    const active = r.id === selectedId;
                    return (
                      <tr
                        key={r.id}
                        onClick={() => setSelectedId(r.id)}
                        className={`cursor-pointer transition hover:bg-[#FAFAF9] ${
                          active ? "bg-[#F5FAFA]" : ""
                        }`}
                      >
                        <td className="px-5 py-2.5 text-[#52525B]">{formatDate(r.createdAt)}</td>
                        <td className="px-3 py-2.5">{r.meta.org || "tidak ada"}</td>
                        <td className="px-3 py-2.5">{r.meta.asset || "tidak ada"}</td>
                        <td className="px-3 py-2.5 font-mono tabular-nums">{fmt(r.overall)}</td>
                        <td className="px-3 py-2.5">
                          <span
                            className="inline-block rounded px-2 py-0.5 text-[11px]"
                            style={{ color: g.color, background: g.bg }}
                          >
                            {r.level}
                          </span>
                        </td>
                        <td className="px-5 py-2.5">
                          <div className="flex items-center justify-end gap-3">
                            <Link
                              href={`/result?id=${r.id}`}
                              className="text-[12px] text-[#0F5257] underline decoration-[#C7DADB] underline-offset-4 hover:text-[#0B4145]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Buka
                            </Link>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                remove(r.id, `${r.meta.org}, ${r.meta.asset}`);
                              }}
                              className="text-[12px] text-[#A8A29E] hover:text-[#B91C1C]"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-[#71717A]">
              Riwayat disimpan di localStorage browser ini, jadi tidak tersinkron antar perangkat.
              Skor tiap domain adalah rata-rata jawaban 0 sampai 5. Level domain mengikuti praktik terendah. Angka ini heuristik prioritas,
              bukan hasil asesmen sertifikasi C2M2.
            </p>
          </div>
        </>
      )}
    </AppShell>
  );
}
