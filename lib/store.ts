"use client";

import type { AssessmentPayload } from "@/lib/scoring";

export type SavedAssessment = {
  id: string;
  meta: AssessmentPayload["meta"];
  answers: Record<string, number>;
  targets: Record<string, number>;
  notes?: Record<string, string>;
  evidence?: AssessmentPayload["evidence"];
  audit?: AssessmentPayload["audit"];
  review?: AssessmentPayload["review"];
  createdAt: string;
  updatedAt: string;
};

export const HISTORY_KEY = "otm-history-v1";

export function loadHistory(): SavedAssessment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && typeof x.id === "string");
  } catch {
    return [];
  }
}

export function saveHistory(list: SavedAssessment[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
}

function newId(): string {
  return `otm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function upsertAssessment(state: AssessmentPayload): string {
  const list = loadHistory();
  const now = new Date().toISOString();
  const id = state.id ?? newId();
  const idx = list.findIndex((x) => x.id === id);
  const record: SavedAssessment = {
    id,
    meta: state.meta,
    answers: state.answers,
    targets: state.targets,
    notes: state.notes,
    evidence: state.evidence,
    audit: state.audit,
    review: state.review,
    createdAt: idx >= 0 ? list[idx].createdAt : now,
    updatedAt: now,
  };
  if (idx >= 0) list[idx] = record;
  else list.push(record);
  saveHistory(list);
  return id;
}

export function getAssessment(id: string): SavedAssessment | undefined {
  return loadHistory().find((x) => x.id === id);
}

export function deleteAssessment(id: string): void {
  saveHistory(loadHistory().filter((x) => x.id !== id));
}

export function toPayload(record: SavedAssessment): AssessmentPayload {
  return {
    id: record.id,
    meta: record.meta,
    answers: record.answers,
    targets: record.targets,
    notes: record.notes,
    evidence: record.evidence,
    audit: record.audit,
    review: record.review,
  };
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
