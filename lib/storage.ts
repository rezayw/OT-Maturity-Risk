"use client";

import { DOMAINS } from "@/lib/domains";
import { defaultTargets, type AssessmentPayload } from "@/lib/scoring";

export const STORAGE_KEY = "otm-assessment-v1";

export function todayISO(): string {
  const now = new Date();
  const tz = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - tz).toISOString().slice(0, 10);
}

export function emptyState(): AssessmentPayload {
  return {
    meta: {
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
    },
    answers: {},
    targets: defaultTargets(),
    notes: {},
    evidence: {},
    audit: [],
    review: { status: "draft" },
  };
}

export function loadState(): AssessmentPayload {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<AssessmentPayload>;
    const base = emptyState();
    return {
      meta: { ...base.meta, ...(parsed.meta ?? {}) },
      answers: { ...(parsed.answers ?? {}) },
      targets: { ...base.targets, ...(parsed.targets ?? {}) },
      notes: { ...(parsed.notes ?? {}) },
      evidence: { ...(parsed.evidence ?? {}) },
      audit: parsed.audit ?? [],
      review: {
        status: (parsed.review?.status ?? "draft") as "draft" | "submitted" | "approved" | "revision",
        submittedBy: parsed.review?.submittedBy,
        submittedAt: parsed.review?.submittedAt,
        reviewer: parsed.review?.reviewer,
        reviewedAt: parsed.review?.reviewedAt,
        comment: parsed.review?.comment,
      },
    };
  } catch {
    return emptyState();
  }
}

export type SaveState = (state: AssessmentPayload) => void;

export function persist(state: AssessmentPayload): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function answeredCount(answers: Record<string, number>): number {
  return Object.values(answers).filter((v) => typeof v === "number").length;
}

export function domainAnswers(answers: Record<string, number>, code: string): number[] {
  const d = DOMAINS.find((x) => x.code === code);
  if (!d) return [];
  return d.questions.map((q) => answers[q.id]).filter((v) => typeof v === "number");
}
