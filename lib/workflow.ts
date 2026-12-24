import type { AssessmentPayload, AuditEvent, ReviewState } from "@/lib/scoring";

export type AuditInput = Omit<AuditEvent, "at">;

export function withAudit(state: AssessmentPayload, event: AuditInput): AssessmentPayload {
  const entry: AuditEvent = { ...event, at: new Date().toISOString() };
  return { ...state, audit: [...(state.audit ?? []), entry] };
}

export function submitForReview(state: AssessmentPayload): AssessmentPayload {
  const by = state.meta.assessor || "Penilai";
  const base: AssessmentPayload = {
    ...state,
    review: {
      ...(state.review ?? { status: "draft" }),
      status: "submitted",
      submittedBy: by,
      submittedAt: new Date().toISOString(),
    },
  };
  return withAudit(base, { by, action: "Submit untuk review", detail: "Penilaian dikirim ke reviewer" });
}

export function approveAssessment(
  state: AssessmentPayload,
  reviewer: string,
  comment: string,
): AssessmentPayload {
  const review: ReviewState = {
    ...(state.review ?? { status: "submitted" }),
    status: "approved",
    reviewer,
    reviewedAt: new Date().toISOString(),
    comment,
  };
  return withAudit({ ...state, review }, { by: reviewer, action: "Setujui penilaian", detail: comment || undefined });
}

export function requestRevision(
  state: AssessmentPayload,
  reviewer: string,
  comment: string,
): AssessmentPayload {
  const review: ReviewState = {
    ...(state.review ?? { status: "submitted" }),
    status: "revision",
    reviewer,
    reviewedAt: new Date().toISOString(),
    comment,
  };
  return withAudit(
    { ...state, review },
    { by: reviewer, action: "Minta revisi", detail: comment || undefined },
  );
}

export function reviewLabel(status?: string): string {
  switch (status) {
    case "submitted":
      return "Menunggu review";
    case "approved":
      return "Disetujui reviewer";
    case "revision":
      return "Perlu revisi";
    default:
      return "Draft";
  }
}

export function reviewColor(status?: string): { color: string; bg: string } {
  switch (status) {
    case "submitted":
      return { color: "#B45309", bg: "#FDF4E8" };
    case "approved":
      return { color: "#0F766E", bg: "#E8F1F1" };
    case "revision":
      return { color: "#B91C1C", bg: "#FEF2F2" };
    default:
      return { color: "#71717A", bg: "#F5F5F4" };
  }
}
