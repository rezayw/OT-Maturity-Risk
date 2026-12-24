"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { DOMAINS } from "@/lib/domains";
import { defaultTargets, type AssessmentMeta, type AssessmentPayload } from "@/lib/scoring";
import { emptyState, loadState, persist, todayISO } from "@/lib/storage";

const SECTORS = [
  "Oil & Gas",
  "Petrochemical & Chemical",
  "Power & Utility",
  "Manufacturing",
  "Mining & Metals",
  "Water & Wastewater",
  "Transportation & Logistics",
  "Lainnya",
];

const EMPLOYEES = ["di bawah 100", "100 sampai 500", "501 sampai 1.000", "1.001 sampai 5.000", "di atas 5.000"];
const SITES = ["1 site", "2 sampai 5 site", "6 sampai 10 site", "di atas 10 site"];
const ROLES = [
  "OT / Control Engineer",
  "OT Security",
  "IT Security / SOC",
  "CISO / Security Manager",
  "Risk / Compliance",
  "Konsultan",
  "Lainnya",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StartClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startNew = searchParams.get("new") === "1";

  const [meta, setMeta] = useState<AssessmentMeta>({
    org: "",
    asset: "",
    assessor: "",
    date: todayISO(),
    sector: "",
    employees: "",
    sites: "",
    role: "",
    email: "",
    consent: false,
    consentAt: "",
    consentVersion: "1.0",
  });
  const [consent, setConsent] = useState(false);
  const [ready, setReady] = useState(false);
  const [resumeCount, setResumeCount] = useState(0);

  useEffect(() => {
    const draft = loadState();
    const answered = Object.keys(draft.answers).length;
    if (!startNew && answered > 0) {
      setMeta({ ...draft.meta, consent: Boolean(draft.meta.consent) });
      setConsent(Boolean(draft.meta.consent));
      setResumeCount(answered);
    } else if (!startNew && draft.meta.org) {
      setMeta({ ...draft.meta, consent: false });
    }
    setReady(true);
  }, [startNew]);

  const emailOk = EMAIL_RE.test(meta.email ?? "");
  const complete =
    meta.org.trim().length > 0 &&
    meta.asset.trim().length > 0 &&
    meta.assessor.trim().length > 0 &&
    Boolean(meta.sector) &&
    Boolean(meta.employees) &&
    Boolean(meta.sites) &&
    Boolean(meta.role) &&
    emailOk &&
    consent;

  function set<K extends keyof AssessmentMeta>(key: K, value: AssessmentMeta[K]) {
    setMeta((m) => ({ ...m, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete) return;
    const draft = loadState();
    const keepAnswers = !startNew && Object.keys(draft.answers).length > 0;
    const next: AssessmentPayload = {
      id: keepAnswers ? draft.id : undefined,
      audit: [
        ...(keepAnswers ? draft.audit ?? [] : []),
        {
          at: new Date().toISOString(),
          by: meta.assessor || "Penilai",
          action: keepAnswers ? "Perbarui identitas penilaian" : "Buat penilaian baru",
          detail: `Persetujuan pemrosesan data versi 1.0 diberikan`,
        },
      ],
      meta: {
        ...meta,
        consent: true,
        consentVersion: "1.0",
        consentAt: draft.meta.consentAt || new Date().toISOString(),
        date: meta.date || todayISO(),
      },
      answers: keepAnswers ? draft.answers : {},
      targets: keepAnswers ? draft.targets : defaultTargets(),
      notes: keepAnswers ? draft.notes : {},
      evidence: keepAnswers ? draft.evidence : {},
      review: { status: "draft" },
    };
    persist(next);
    router.push("/assessment");
  }

  const sidebar = (
    <nav>
      <p className="px-2 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
        Alur penilaian
      </p>
      <ol className="space-y-1">
        <li className="rounded-md bg-[#E8F1F1] px-2.5 py-2 text-[13px] font-medium text-[#0F5257]">
          1. Identitas &amp; persetujuan
        </li>
        <li className="px-2.5 py-2 text-[13px] text-[#52525B]">
          2. Kuesioner {DOMAINS.length * 4} butir
        </li>
        <li className="px-2.5 py-2 text-[13px] text-[#52525B]">3. Hasil &amp; laporan</li>
      </ol>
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

  const fieldClass =
    "mt-1.5 w-full rounded-md border border-[#E7E5E4] bg-white px-3 py-2 text-sm outline-none transition focus:border-[#0F5257]";
  const selectClass = (value?: string) =>
    `${fieldClass} ${value ? "text-[#14181F]" : "text-[#A8A29E]"}`;

  return (
    <AppShell crumb="Identitas & persetujuan" sidebar={sidebar}>
      {!ready ? (
        <p className="text-sm text-[#71717A]">Memuat...</p>
      ) : (
        <form onSubmit={submit} className="rounded-xl border border-[#E7E5E4] bg-white">
          <div className="border-b border-[#F1F0EE] px-6 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
              Sebelum mulai, langkah 1 dari 3
            </p>
            <h1 className="mt-1.5 text-lg font-semibold">Kuesioner singkat</h1>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Semua kolom wajib diisi. Data ini dipakai untuk profil penilaian pada laporan PDF.
            </p>
            {resumeCount > 0 && (
              <p className="mt-3 inline-block rounded-md bg-[#FDF4E8] px-3 py-1.5 text-[11px] text-[#8A4A08]">
                Melanjutkan draft: {resumeCount} jawaban sudah tersimpan dan tidak dihapus.
              </p>
            )}
          </div>

          <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Nama perusahaan / organisasi
              </span>
              <input
                value={meta.org}
                onChange={(e) => set("org", e.target.value)}
                placeholder="Contoh: PT Contoh Energi"
                className={fieldClass}
                required
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Sektor industri
              </span>
              <select
                value={meta.sector}
                onChange={(e) => set("sector", e.target.value)}
                className={selectClass(meta.sector)}
                required
              >
                <option value="">Pilih sektor</option>
                {SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Jumlah karyawan
              </span>
              <select
                value={meta.employees}
                onChange={(e) => set("employees", e.target.value)}
                className={selectClass(meta.employees)}
                required
              >
                <option value="">Pilih jumlah</option>
                {EMPLOYEES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Jumlah site / area OT
              </span>
              <select
                value={meta.sites}
                onChange={(e) => set("sites", e.target.value)}
                className={selectClass(meta.sites)}
                required
              >
                <option value="">Pilih jumlah</option>
                {SITES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Aset atau area yang dinilai
              </span>
              <input
                value={meta.asset}
                onChange={(e) => set("asset", e.target.value)}
                placeholder="Contoh: Central Processing Plant"
                className={fieldClass}
                required
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Nama penilai
              </span>
              <input
                value={meta.assessor}
                onChange={(e) => set("assessor", e.target.value)}
                placeholder="Nama lengkap"
                className={fieldClass}
                required
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Jabatan / peran
              </span>
              <select
                value={meta.role}
                onChange={(e) => set("role", e.target.value)}
                className={selectClass(meta.role)}
                required
              >
                <option value="">Pilih peran</option>
                {ROLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#71717A]">
                Email
              </span>
              <input
                type="email"
                value={meta.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="nama@perusahaan.co.id"
                className={fieldClass}
                required
              />
              {(meta.email ?? "").length > 0 && !emailOk && (
                <span className="mt-1 block text-[11px] text-[#B91C1C]">
                  Format email belum benar.
                </span>
              )}
            </label>
          </div>

          <div className="border-t border-[#F1F0EE] px-6 py-5">
            <div className="rounded-lg border border-[#E7E5E4] bg-[#FAFAF9] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A8A29E]">
                Persetujuan pemrosesan data
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#52525B]">
                Saya setuju data yang saya isi (identitas perusahaan, sektor, jumlah karyawan,
                jumlah site, data penilai, dan jawaban kuesioner) diproses untuk keperluan
                penilaian maturity OT dan penyusunan laporan. Saya memahami jawaban tersimpan di
                browser ini, tidak dikirim ke server sampai laporan PDF diunduh, dan dapat dihapus
                lewat dashboard.
              </p>
              <label className="mt-3 flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#0F5257]"
                />
                <span className="text-[13px] font-medium text-[#14181F]">
                  Saya setuju dan memahami pemrosesan data tersebut
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F1F0EE] px-6 py-4">
            <Link href="/" className="text-[13px] text-[#71717A] hover:text-[#14181F]">
              Batal
            </Link>
            <button
              type="submit"
              disabled={!complete}
              className="rounded-md bg-[#0F5257] px-5 py-2.5 text-[13px] font-medium text-white transition hover:bg-[#0B4145] disabled:opacity-40"
            >
              Setuju dan mulai
            </button>
          </div>
        </form>
      )}
    </AppShell>
  );
}
