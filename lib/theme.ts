export const THEME = {
  ink: "#14181F",
  muted: "#71717A",
  paper: "#F7F7F5",
  card: "#FFFFFF",
  line: "#E7E5E4",
  lineSoft: "#F1F0EE",
  primary: "#0F5257",
  primaryHover: "#0B4145",
  primarySoft: "#E8F1F1",
  accent: "#B45309",
  accentSoft: "#FDF4E8",
};

export type Grade = {
  value: number;
  name: string;
  hint: string;
  color: string;
  bg: string;
};

export const GRADES: Grade[] = [
  { value: 0, name: "Belum ada", hint: "Praktik tidak dilakukan", color: "#78716C", bg: "#F5F5F4" },
  { value: 1, name: "Initial", hint: "Ad hoc, bergantung individu", color: "#B91C1C", bg: "#FEF2F2" },
  { value: 2, name: "Managed", hint: "Terdokumentasi, belum konsisten", color: "#C2410C", bg: "#FFF7ED" },
  { value: 3, name: "Defined", hint: "Diterapkan konsisten di semua site/aset", color: "#A16207", bg: "#FEFCE8" },
  { value: 4, name: "Measured", hint: "Diukur dengan KPI, review berkala", color: "#0F766E", bg: "#F0FDFA" },
  { value: 5, name: "Optimizing", hint: "Perbaikan berkelanjutan dan otomatis", color: "#0F5257", bg: "#E8F1F1" },
];

export function gradeOf(value: number): Grade {
  const idx = Math.max(0, Math.min(5, Math.round(value)));
  return GRADES[idx];
}
