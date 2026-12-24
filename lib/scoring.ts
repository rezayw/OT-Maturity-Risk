import { DOMAINS, LEVELS, type Domain } from "./domains";

export type Answers = Record<string, number>;
export type Targets = Record<string, number>;

export type AssessmentMeta = {
  org: string;
  asset: string;
  assessor: string;
  date: string;
  sector?: string;
  employees?: string;
  sites?: string;
  role?: string;
  email?: string;
  consent?: boolean;
  consentAt?: string;
  consentVersion?: string;
};

export type EvidenceItem = {
  id: string;
  name: string;
  size: number;
  type: string;
  addedAt: string;
};

export type AuditEvent = {
  at: string;
  by: string;
  action: string;
  detail?: string;
};

export type ReviewState = {
  status: "draft" | "submitted" | "approved" | "revision";
  submittedBy?: string;
  submittedAt?: string;
  reviewer?: string;
  reviewedAt?: string;
  comment?: string;
};

export type AssessmentPayload = {
  id?: string;
  meta: AssessmentMeta;
  answers: Answers;
  targets: Targets;
  notes?: Record<string, string>;
  evidence?: Record<string, EvidenceItem[]>;
  audit?: AuditEvent[];
  review?: ReviewState;
};

export type DomainScore = {
  code: string;
  label: string;
  short: string;
  c2m2: string;
  fr: string;
  iso: string;
  score: number;
  levelIdx: number;
  level: string;
  target: number;
  gap: number;
};

export function levelIndex(score: number): number {
  if (score < 0.5) return 0;
  if (score < 1.5) return 1;
  if (score < 2.5) return 2;
  if (score < 3.5) return 3;
  if (score < 4.5) return 4;
  return 5;
}

export function levelName(score: number): string {
  return LEVELS[levelIndex(score)].name;
}

/** Rata-rata nilai praktik pada satu domain (dipakai untuk radar dan tren). */
export function domainScore(domain: Domain, answers: Answers): number {
  const values = domain.questions.map((q) => answers[q.id] ?? 0);
  const sum = values.reduce((a, b) => a + b, 0);
  return Math.round((sum / values.length) * 100) / 100;
}

/** Level domain mengikuti prinsip all-or-nothing C2M2: praktik terendah menentukan level. */
export function domainLevel(domain: Domain, answers: Answers): number {
  const values = domain.questions.map((q) => answers[q.id] ?? 0);
  return Math.min(...values);
}

export function computeScores(answers: Answers, targets: Targets): DomainScore[] {
  return DOMAINS.map((d) => {
    const score = domainScore(d, answers);
    const levelIdx = domainLevel(d, answers);
    const target = targets[d.code] ?? 3;
    return {
      code: d.code,
      label: d.label,
      short: d.short,
      c2m2: d.c2m2,
      fr: d.fr,
      iso: d.iso,
      score,
      levelIdx,
      level: LEVELS[levelIdx].name,
      target,
      gap: Math.max(0, target - levelIdx),
    };
  });
}

export function overallScore(scores: DomainScore[]): number {
  const sum = scores.reduce((a, s) => a + s.score, 0);
  return Math.round((sum / scores.length) * 100) / 100;
}

export function fmt(n: number): string {
  return n.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
}

export function defaultTargets(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of DOMAINS) out[d.code] = 3;
  return out;
}
