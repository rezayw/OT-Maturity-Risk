import { renderToBuffer } from "@react-pdf/renderer";
import ReportDocument from "@/lib/report/ReportDocument";
import { DOMAINS } from "@/lib/domains";
import { defaultTargets, type AssessmentPayload } from "@/lib/scoring";

export const runtime = "nodejs";
export const maxDuration = 60;

function sanitize(input: unknown, max = 200): string {
  if (typeof input !== "string") return "";
  return input.replace(/[<>]/g, "").slice(0, max).trim();
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Payload bukan JSON yang valid", { status: 400 });
  }

  const raw = body as Partial<AssessmentPayload> | null;
  const answersRaw = raw?.answers ?? {};
  const targetsRaw = raw?.targets ?? {};

  const answers: Record<string, number> = {};
  for (const d of DOMAINS) {
    for (const q of d.questions) {
      const v = Number((answersRaw as Record<string, unknown>)[q.id]);
      if (!Number.isInteger(v) || v < 0 || v > 5) {
        return new Response(`Jawaban tidak valid untuk pertanyaan ${q.id}`, { status: 400 });
      }
      answers[q.id] = v;
    }
  }

  const targets = defaultTargets();
  for (const d of DOMAINS) {
    const v = Number((targetsRaw as Record<string, unknown>)[d.code]);
    if (Number.isInteger(v) && v >= 0 && v <= 5) targets[d.code] = v;
  }

  const notesRaw = (raw?.notes ?? {}) as Record<string, unknown>;
  const notes: Record<string, string> = {};
  for (const d of DOMAINS) {
    const v = notesRaw[d.code];
    if (typeof v === "string" && v.trim().length > 0) notes[d.code] = sanitize(v, 400);
  }

  const state: AssessmentPayload = {
    notes,
    meta: {
      org: sanitize(raw?.meta?.org),
      asset: sanitize(raw?.meta?.asset),
      assessor: sanitize(raw?.meta?.assessor),
      date: sanitize(raw?.meta?.date, 40) || new Date().toISOString().slice(0, 10),
      sector: sanitize(raw?.meta?.sector, 80),
      employees: sanitize(raw?.meta?.employees, 40),
      sites: sanitize(raw?.meta?.sites, 40),
      role: sanitize(raw?.meta?.role, 80),
      email: sanitize(raw?.meta?.email, 120),
      consent: Boolean(raw?.meta?.consent),
      consentAt: sanitize(raw?.meta?.consentAt, 40),
      consentVersion: sanitize(raw?.meta?.consentVersion, 10),
    },
    answers,
    targets,
  };

  try {
    const buffer = await renderToBuffer(<ReportDocument state={state} />);
    const filename = `ot-maturity-report-${(state.meta.org || "organisasi")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .toLowerCase()}-${state.meta.date}.pdf`;

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Gagal merender PDF", err);
    return new Response("Gagal merender laporan PDF", { status: 500 });
  }
}
