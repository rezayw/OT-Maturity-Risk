import path from "node:path";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Svg,
  Polygon,
  Line,
  G,
  Font,
} from "@react-pdf/renderer";
import { DOMAINS, LEVELS } from "@/lib/domains";
import { computeScores, overallScore, levelName, levelIndex, fmt, type AssessmentPayload, type DomainScore } from "@/lib/scoring";
import { axes, labelPos, MAX_LEVEL, polygonPoints, rings } from "@/lib/radar";
import { analyse, domainComment, gradeColors, horizonForGap, OT_KNOWLEDGE } from "@/lib/report/rules";
import { reviewColor, reviewLabel } from "@/lib/workflow";

Font.register({
  family: "Arial",
  fonts: [{ src: path.join(process.cwd(), "assets", "fonts", "Arial.ttf") }],
});
Font.register({
  family: "Arial-Bold",
  fonts: [{ src: path.join(process.cwd(), "assets", "fonts", "Arial-Bold.ttf") }],
});

const TEAL = "#0F5257";
const TEAL_SOFT = "#E8F1F1";
const COPPER = "#B45309";
const COPPER_SOFT = "#FDF4E8";
const INK = "#14181F";
const MUTED = "#71717A";
const LINE = "#E7E5E4";
const PAPER = "#FAFAF9";

const styles = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 50, paddingHorizontal: 40, fontFamily: "Arial", fontSize: 9.5, color: INK },
  footer: {
    position: "absolute",
    bottom: 22,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: MUTED,
    borderTopWidth: 0.5,
    borderTopColor: LINE,
    paddingTop: 6,
  },
  eyebrow: { fontSize: 7, fontFamily: "Arial-Bold", color: COPPER, letterSpacing: 1.4, marginBottom: 3 },
  sectionTitle: { fontSize: 16, fontFamily: "Arial-Bold", color: INK, marginBottom: 2 },
  rule: { width: 42, height: 2.5, backgroundColor: TEAL, marginTop: 6, marginBottom: 14 },
  h2: { fontSize: 11, fontFamily: "Arial-Bold", color: TEAL, marginTop: 14, marginBottom: 6 },
  p: { fontSize: 9, lineHeight: 1.5, color: INK, marginBottom: 6 },
  small: { fontSize: 7.6, color: MUTED, lineHeight: 1.45 },

  coverBand: { backgroundColor: TEAL, padding: 26, borderRadius: 8 },
  coverKicker: { fontSize: 7.5, color: "#9EC5C7", letterSpacing: 1.6, fontFamily: "Arial-Bold", marginBottom: 10 },
  coverOrg: { fontSize: 25, color: "#FFFFFF", fontFamily: "Arial-Bold", lineHeight: 1.1 },
  coverSub: { fontSize: 10, color: "#CFE3E4", marginTop: 8, lineHeight: 1.4 },
  coverStripe: { height: 3, backgroundColor: COPPER, marginTop: 0 },

  metaRow: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 6 },
  metaKey: { width: 122, fontSize: 7, color: MUTED, letterSpacing: 0.6, paddingTop: 1.5 },
  metaVal: { flex: 1, fontSize: 9.5, color: INK },

  kpiRow: { flexDirection: "row", marginTop: 4, marginBottom: 10 },
  kpi: { flex: 1, borderWidth: 0.6, borderColor: LINE, borderRadius: 6, paddingTop: 8, paddingBottom: 8, paddingHorizontal: 9, marginRight: 8 },
  kpiLast: { flex: 1, borderWidth: 0.6, borderColor: LINE, borderRadius: 6, paddingTop: 8, paddingBottom: 8, paddingHorizontal: 9 },
  kpiLabel: { fontSize: 6.4, color: MUTED, letterSpacing: 0.8, marginBottom: 3 },
  kpiValue: { fontSize: 17, fontFamily: "Arial-Bold", color: INK },
  kpiHint: { fontSize: 6.8, color: MUTED, marginTop: 2 },

  verdict: { borderLeftWidth: 3, borderRadius: 4, padding: 10, marginBottom: 12 },
  verdictLabel: { fontSize: 6.6, fontFamily: "Arial-Bold", letterSpacing: 1, marginBottom: 3 },
  verdictTitle: { fontSize: 11.5, fontFamily: "Arial-Bold", color: INK },

  chip: { borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1.5, fontSize: 6.8, fontFamily: "Arial-Bold" },

  tableHead: { flexDirection: "row", backgroundColor: PAPER, borderBottomWidth: 0.6, borderBottomColor: LINE, paddingVertical: 5 },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 5, alignItems: "center" },
  th: { fontSize: 6.8, fontFamily: "Arial-Bold", color: MUTED, letterSpacing: 0.5 },
  td: { fontSize: 7.8, color: INK },

  radarLegend: { flexDirection: "row", justifyContent: "center", marginTop: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", marginHorizontal: 8 },
  legendText: { fontSize: 7, color: MUTED, marginLeft: 4 },

  domainCard: { borderWidth: 0.6, borderColor: LINE, borderRadius: 6, padding: 10, marginBottom: 8 },
  domainHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 5 },
  domainName: { fontSize: 10, fontFamily: "Arial-Bold", color: INK },
  domainMeta: { fontSize: 6.8, color: MUTED, marginTop: 2 },
  labelSmall: { fontSize: 6.4, fontFamily: "Arial-Bold", color: MUTED, letterSpacing: 0.8, marginBottom: 2.5, marginTop: 5 },
  finding: { fontSize: 7.6, lineHeight: 1.4, color: INK, marginBottom: 2.5 },
  rec: { fontSize: 7.6, lineHeight: 1.4, color: INK, marginBottom: 3 },

  weaknessRow: { flexDirection: "row", marginBottom: 5 },
  weaknessNum: { width: 16, fontSize: 7.4, fontFamily: "Arial-Bold", color: COPPER },
  weaknessBody: { flex: 1 },
  weaknessName: { fontSize: 8, fontFamily: "Arial-Bold", color: INK },
  weaknessText: { fontSize: 7.4, color: MUTED, lineHeight: 1.4 },

  infoHead: { backgroundColor: TEAL, paddingVertical: 4, paddingHorizontal: 5, borderRadius: 3 },
  infoHeadText: { fontSize: 6.8, fontFamily: "Arial-Bold", color: "#FFFFFF", letterSpacing: 0.6 },
});

const RADAR_W = 470;
const RADAR_H = 388;
const RCX = RADAR_W / 2;
const RCY = 196;
const RR = 124;

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <View>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.rule} />
    </View>
  );
}

function PageFooter({ org }: { org: string }) {
  return (
    <Text style={styles.footer} fixed render={({ pageNumber, totalPages }) => (
      `${org || "OT Maturity Assessment"}, Laporan Penilaian OT Maturity, Halaman ${pageNumber} dari ${totalPages}`
    )} />
  );
}

function Chip({ text, color, bg }: { text: string; color: string; bg: string }) {
  return <Text style={[styles.chip, { color, backgroundColor: bg }]}>{text}</Text>;
}

function RadarPdf({ scores }: { scores: DomainScore[] }) {
  const n = scores.length;
  const grid = rings(n, MAX_LEVEL, RCX, RCY, RR);
  const spokes = axes(n, RCX, RCY, RR);
  const current = polygonPoints(scores.map((s) => s.score), MAX_LEVEL, RCX, RCY, RR);
  const target = polygonPoints(scores.map((s) => s.target), MAX_LEVEL, RCX, RCY, RR);

  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={RADAR_W} height={RADAR_H}>
        {grid.map((g) => (
          <Polygon key={g.value} points={g.points} fill="none" stroke="#E7E5E4" strokeWidth={0.7} />
        ))}
        {spokes.map((s, i) => (
          <Line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#E7E5E4" strokeWidth={0.7} />
        ))}
        {[1, 2, 3, 4, 5].map((v) => (
          <Text key={v} x={RCX + 3} y={RCY - (v / MAX_LEVEL) * RR + 3} style={{ fontSize: 6, fontFamily: "Arial" }} fill="#A8A29E">
            {String(v)}
          </Text>
        ))}
        <Polygon points={target} fill="none" stroke={COPPER} strokeWidth={1.4} strokeDasharray="5 3" />
        <Polygon points={current} fill={TEAL} fillOpacity={0.18} stroke={TEAL} strokeWidth={1.8} />
        {scores.map((s, i) => {
          const p = labelPos(i, n, RCX, RCY, RR + 16);
          const isTop = p.dy < 0;
          const y1 = isTop ? p.y - 4 : p.y + 5;
          return (
            <G key={s.code}>
              <Text x={p.x} y={y1} style={{ fontSize: 7.4, fontFamily: "Arial-Bold" }} fill={INK} textAnchor={p.anchor}>
                {s.short}
              </Text>
              <Text x={p.x} y={y1 + 8} style={{ fontSize: 6.4, fontFamily: "Arial" }} fill={MUTED} textAnchor={p.anchor}>
                {`${s.code} ${fmt(s.score)}`}
              </Text>
            </G>
          );
        })}
      </Svg>
      <View style={styles.radarLegend}>
        <View style={styles.legendItem}>
          <Svg width={24} height={8}>
            <Line x1={0} y1={4} x2={24} y2={4} stroke={TEAL} strokeWidth={1.8} />
          </Svg>
          <Text style={styles.legendText}>Current</Text>
        </View>
        <View style={styles.legendItem}>
          <Svg width={24} height={8}>
            <Line x1={0} y1={4} x2={24} y2={4} stroke={COPPER} strokeWidth={1.4} strokeDasharray="4 3" />
          </Svg>
          <Text style={styles.legendText}>Target</Text>
        </View>
      </View>
    </View>
  );
}

function ScoreBars({ scores }: { scores: DomainScore[] }) {
  return (
    <View style={{ marginTop: 4 }}>
      {scores.map((s) => {
        const g = gradeColors(s.levelIdx);
        return (
          <View key={s.code} style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
            <Text style={{ width: 118, fontSize: 7.4, color: INK }}>{s.label}</Text>
            <View style={{ flex: 1, height: 7, backgroundColor: "#F1F0EE", borderRadius: 3, marginRight: 8 }}>
              <View style={{ width: `${(s.score / 5) * 100}%`, height: 7, backgroundColor: g.color, borderRadius: 3 }} />
            </View>
            <Text style={{ width: 26, fontSize: 7.4, fontFamily: "Arial-Bold", color: INK, textAlign: "right" }}>
              {fmt(s.score)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function ReportDocument({ state }: { state: AssessmentPayload }) {
  const scores = computeScores(state.answers, state.targets);
  const overall = overallScore(scores);
  const a = analyse(state, scores, overall);
  const meta = state.meta;
  const domainByCode = (code: string) => DOMAINS.find((d) => d.code === code)!;

  return (
    <Document
      title={`Laporan Penilaian OT Maturity untuk ${meta.org || "Organisasi"}`}
      author={meta.assessor || "OT Maturity Assessment"}
      subject="Laporan penilaian maturity keamanan OT berbasis DOE C2M2 v2.0, IEC 62443, dan NIST SP 800-82 R3"
    >
      {/* COVER */}
      <Page size="A4" style={styles.page}>
        <View style={styles.coverBand}>
          <Text style={styles.coverKicker}>LAPORAN PENILAIAN MATURITY OT</Text>
          <Text style={styles.coverOrg}>{meta.org || "Organisasi"}</Text>
          <Text style={styles.coverSub}>
            {meta.asset || "Aset OT"}, {meta.date}
          </Text>
        </View>
        <View style={styles.coverStripe} />

        <View style={{ marginTop: 22, flexDirection: "row" }}>
          <View style={{ flex: 1, marginRight: 16 }}>
            <Text style={styles.eyebrow}>DISUSUN UNTUK</Text>
            <Text style={{ fontSize: 11, fontFamily: "Arial-Bold", color: INK }}>{meta.org || "-"}</Text>
            <Text style={styles.small}>{meta.asset || "-"}</Text>
            {meta.sector ? <Text style={styles.small}>{meta.sector}</Text> : null}
            {(meta.employees || meta.sites) && (
              <Text style={styles.small}>
                {[meta.employees ? `${meta.employees} karyawan` : "", meta.sites].filter(Boolean).join(", ")}
              </Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>PENILAI</Text>
            <Text style={{ fontSize: 11, fontFamily: "Arial-Bold", color: INK }}>{meta.assessor || "-"}</Text>
            <Text style={styles.small}>{meta.role || "-"}</Text>
            {meta.email ? <Text style={styles.small}>{meta.email}</Text> : null}
          </View>
        </View>

        <View style={{ marginTop: 16 }}>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>SKOR TOTAL</Text>
            <Text style={styles.metaVal}>
              {fmt(overall)} / 5 ({levelName(overall)})
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>KATEGORI RISIKO</Text>
            <View style={{ flex: 1 }}>
              <Chip text={a.risk.label.toUpperCase()} color={a.risk.color} bg={a.risk.bg} />
            </View>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>METODE</Text>
            <Text style={styles.metaVal}>Self-assessment, kuesioner 40 butir, 10 domain C2M2 v2.0</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>PERSETUJUAN DATA</Text>
            <Text style={styles.metaVal}>
              {meta.consent
                ? `Disetujui penilai${meta.consentAt ? ` pada ${meta.consentAt.slice(0, 10)}` : ""}${
                    meta.consentVersion ? ` (versi teks ${meta.consentVersion})` : ""
                  }`
                : "-"}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>STATUS PENILAIAN</Text>
            <View style={{ flex: 1 }}>
              <Chip
                text={reviewLabel(state.review?.status).toUpperCase()}
                color={reviewColor(state.review?.status).color}
                bg={reviewColor(state.review?.status).bg}
              />
            </View>
          </View>
          {state.review?.status === "approved" && state.review?.reviewer ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>DISETUJUI OLEH</Text>
              <Text style={styles.metaVal}>
                {state.review.reviewer}
                {state.review.reviewedAt ? `, ${state.review.reviewedAt.slice(0, 10)}` : ""}
                {state.review.comment ? `, catatan: ${state.review.comment}` : ""}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={{ marginTop: 22 }}>
          <Text style={styles.eyebrow}>ISI LAPORAN</Text>
          {[
            "Ringkasan eksekutif dan tiga prioritas perbaikan",
            "Profil maturity: radar diagram, skor, dan horizon target",
            "Matriks penilaian, rubrik level, dan matriks praktik",
            "Tentang OT dan kelemahan umum ICS",
            "Hasil analisis per domain",
            "Kesimpulan, roadmap, metodologi, dan lampiran jawaban",
          ].map((item, i) => (
            <Text key={item} style={[styles.small, { color: "#52525B" }]}>
              {`${i + 1}.  ${item}`}
            </Text>
          ))}
        </View>

        <View style={{ marginTop: 18 }}>
          <Text style={styles.small}>
            Disusun berdasarkan DOE C2M2 v2.0, IEC 62443 (2-1, 3-2, 3-3, 2-4), dan NIST SP 800-82 R3.
            Hasil bersifat self-assessment dan bukan hasil asesmen sertifikasi.
          </Text>
        </View>

        <PageFooter org={meta.org} />
      </Page>

      {/* EXECUTIVE SUMMARY */}
      <Page size="A4" style={styles.page}>
        <SectionHeader eyebrow="BAGIAN 1" title="Ringkasan Eksekutif" />

        <View style={[styles.verdict, { backgroundColor: a.risk.bg, borderLeftColor: a.risk.color }]}>
          <Text style={[styles.verdictLabel, { color: a.risk.color }]}>KESIMPULAN UTAMA</Text>
          <Text style={styles.verdictTitle}>{a.band.title}</Text>
          <Text style={[styles.p, { marginTop: 4, marginBottom: 0, fontSize: 8.4 }]}>{a.band.condition}</Text>
        </View>

        <View style={styles.kpiRow}>
          <View style={[styles.kpi, { borderTopWidth: 3, borderTopColor: TEAL }]}>
            <Text style={styles.kpiLabel}>SKOR TOTAL</Text>
            <Text style={styles.kpiValue}>{fmt(overall)}</Text>
            <Text style={styles.kpiHint}>dari 5, level {levelName(overall)}</Text>
          </View>
          <View style={[styles.kpi, { borderTopWidth: 3, borderTopColor: a.risk.color }]}>
            <Text style={styles.kpiLabel}>KATEGORI RISIKO</Text>
            <Text style={[styles.kpiValue, { color: a.risk.color }]}>{a.risk.label}</Text>
            <Text style={styles.kpiHint}>{a.belowTarget.length} domain di bawah target</Text>
          </View>
          <View style={[styles.kpi, { borderTopWidth: 3, borderTopColor: COPPER }]}>
            <Text style={styles.kpiLabel}>GAP TERBESAR</Text>
            <Text style={styles.kpiValue}>{fmt(a.maxGap.gap)}</Text>
            <Text style={styles.kpiHint}>
              {a.maxGap.gap > 0 ? a.maxGap.label : "Semua domain mencapai target"}
            </Text>
          </View>
          <View style={[styles.kpiLast, { borderTopWidth: 3, borderTopColor: "#A8A29E" }]}>
            <Text style={styles.kpiLabel}>QUICK WIN</Text>
            <Text style={styles.kpiValue}>{a.quickWins.length}</Text>
            <Text style={styles.kpiHint}>domain dengan gap maks. 1</Text>
          </View>
        </View>

        {a.execParagraphs.map((p, i) => (
          <Text key={i} style={styles.p}>
            {p}
          </Text>
        ))}

        <Text style={styles.h2}>Tiga Prioritas Perbaikan</Text>
        <View style={[styles.tableHead, { marginTop: 2 }]}>
          <Text style={[styles.th, { width: 16 }]}>#</Text>
          <Text style={[styles.th, { width: 118 }]}>DOMAIN</Text>
          <Text style={[styles.th, { width: 34 }]}>SKOR</Text>
          <Text style={[styles.th, { width: 34 }]}>TARGET</Text>
          <Text style={[styles.th, { width: 34 }]}>GAP</Text>
          <Text style={[styles.th, { width: 58 }]}>HORIZON</Text>
          <Text style={[styles.th, { flex: 1 }]}>AKSI UTAMA</Text>
        </View>
        {a.priorities.map((p, i) => {
          const h = horizonForGap(p.gap);
          const domain = domainByCode(p.code);
          const q = domain.questions.find((x) => (state.answers[x.id] ?? 0) < Math.round(p.target)) ?? domain.questions[0];
          return (
            <View key={p.code} style={styles.tableRow} wrap={false}>
              <Text style={[styles.td, { width: 16, fontFamily: "Arial-Bold", color: COPPER }]}>{`0${i + 1}`}</Text>
              <Text style={[styles.td, { width: 118, fontFamily: "Arial-Bold" }]}>{p.label}</Text>
              <Text style={[styles.td, { width: 34 }]}>{fmt(p.score)}</Text>
              <Text style={[styles.td, { width: 34 }]}>{p.target}</Text>
              <Text style={[styles.td, { width: 34, color: a.risk.color }]}>{fmt(p.gap)}</Text>
              <View style={{ width: 58 }}>
                <Chip text={h.label} color={h.color} bg={h.bg} />
              </View>
              <Text style={{ flex: 1, fontSize: 7, color: MUTED, lineHeight: 1.35 }}>{q.rec}</Text>
            </View>
          );
        })}

        <Text style={styles.small}>
          Aturan penilaian: skor domain adalah rata-rata 4 praktik pada skala 0 sampai 5, level domain mengikuti
          praktik terendah sesuai prinsip all-or-nothing C2M2. Kategori risiko mengikuti level maturity: level 0
          sampai 1 Tinggi, level 2 sampai 3 Sedang, level 4 sampai 5 Rendah. Horizon waktu ditetapkan dari gap
          level terhadap target: 1,5 atau lebih masuk 0 sampai 3 bulan, 0,75 sampai di bawah 1,5 masuk 3 sampai
          6 bulan, di bawah 0,75 masuk 6 sampai 12 bulan.
        </Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* RADAR + SCORES */}
      <Page size="A4" style={styles.page}>
        <SectionHeader eyebrow="BAGIAN 2" title="Profil Maturity" />
        <Text style={styles.p}>
          Radar membandingkan skor aktual (current) dengan target per domain. Sumbu radar adalah 10 domain
          DOE C2M2 v2.0 dengan skala 0 sampai 5.
        </Text>

        <RadarPdf scores={scores} />

        <Text style={styles.h2}>Skor dan Horizon per Domain</Text>
        <View style={styles.tableHead}>
          <Text style={[styles.th, { width: 120 }]}>DOMAIN</Text>
          <Text style={[styles.th, { width: 30 }]}>KODE</Text>
          <Text style={[styles.th, { width: 34 }]}>SKOR</Text>
          <Text style={[styles.th, { width: 34 }]}>TARGET</Text>
          <Text style={[styles.th, { width: 30 }]}>GAP</Text>
          <Text style={[styles.th, { width: 66 }]}>LEVEL</Text>
          <Text style={[styles.th, { flex: 1 }]}>HORIZON</Text>
        </View>
        {scores.map((s) => {
          const g = gradeColors(s.levelIdx);
          const h = horizonForGap(s.gap);
          return (
            <View key={s.code} style={styles.tableRow} wrap={false}>
              <Text style={[styles.td, { width: 120 }]}>{s.label}</Text>
              <Text style={[styles.td, { width: 30, color: MUTED }]}>{s.code}</Text>
              <Text style={[styles.td, { width: 34 }]}>{fmt(s.score)}</Text>
              <Text style={[styles.td, { width: 34 }]}>{s.target}</Text>
              <Text style={[styles.td, { width: 30 }]}>{fmt(s.gap)}</Text>
              <View style={{ width: 66 }}>
                <Chip text={s.level} color={g.color} bg={g.bg} />
              </View>
              <View style={{ flex: 1 }}>
                <Chip text={h.label} color={h.color} bg={h.bg} />
              </View>
            </View>
          );
        })}

        <Text style={styles.small}>
          Kolom skor berisi rata-rata 4 praktik. Kolom level mengikuti praktik terendah pada domain tersebut
          (all-or-nothing C2M2). Gap dihitung dari level terhadap target, lalu horizon mengikuti aturan gap:
          1,5 atau lebih berarti 0 sampai 3 bulan, 0,75 sampai di bawah 1,5 berarti 3 sampai 6 bulan, di bawah
          0,75 berarti 6 sampai 12 bulan.
        </Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* DISTRIBUTION + BARS */}
      <Page size="A4" style={styles.page}>
        <SectionHeader eyebrow="BAGIAN 2 (lanjutan)" title="Sebaran dan Posisi Skor" />

        <View style={styles.kpiRow}>
          <View style={[styles.kpi, { borderTopWidth: 3, borderTopColor: "#B91C1C" }]}>
            <Text style={styles.kpiLabel}>LEVEL DI BAWAH 2</Text>
            <Text style={styles.kpiValue}>{a.lowDomains.length}</Text>
            <Text style={styles.kpiHint}>domain belum memadai</Text>
          </View>
          <View style={[styles.kpi, { borderTopWidth: 3, borderTopColor: COPPER }]}>
            <Text style={styles.kpiLabel}>LEVEL 2 ATAU 3</Text>
            <Text style={styles.kpiValue}>{a.midDomains.length}</Text>
            <Text style={styles.kpiHint}>domain terdokumentasi atau diterapkan</Text>
          </View>
          <View style={[styles.kpiLast, { borderTopWidth: 3, borderTopColor: TEAL }]}>
            <Text style={styles.kpiLabel}>LEVEL 4 KE ATAS</Text>
            <Text style={styles.kpiValue}>{a.highDomains.length}</Text>
            <Text style={styles.kpiHint}>domain terukur atau optimizing</Text>
          </View>
        </View>

        <Text style={styles.p}>
          Sebaran level menunjukkan bentuk program hari ini: {a.lowDomains.length} domain berada di level 0 atau
          1, {a.midDomains.length} domain di level 2 atau 3, dan {a.highDomains.length} domain di level 4 ke atas.
          Level domain mengikuti praktik terendah, sehingga satu praktik yang belum berjalan sudah menahan
          domain pada level bawah. {a.band.condition} {a.band.focus}
        </Text>

        <Text style={styles.h2}>Posisi Skor terhadap Target</Text>
        <ScoreBars scores={scores} />
        <Text style={styles.small}>
          Panjang bar adalah skor domain pada skala 0 sampai 5, warna mengikuti grade maturity. Target default 3
          (Defined) dan dapat diubah penilai sebelum laporan diunduh.
        </Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* MATRIX */}
      <Page size="A4" style={styles.page}>
        <SectionHeader eyebrow="BAGIAN 3" title="Matriks Penilaian" />
        <Text style={styles.p}>
          Matriks ini memperlihatkan posisi setiap domain pada skala maturity beserta rubrik yang dipakai
          untuk menilai. Kolom skor berisi rata-rata 4 praktik, kolom target berisi target yang ditetapkan
          penilai, dan sel bertanda menunjukkan level yang dicapai domain.
        </Text>

        <Text style={styles.h2}>Matriks Maturity per Domain</Text>
        <View style={styles.tableHead}>
          <Text style={[styles.th, { width: 92 }]}>DOMAIN</Text>
          {[0, 1, 2, 3, 4, 5].map((v) => (
            <Text key={v} style={[styles.th, { width: 36, textAlign: "center" }]}>{`LEVEL ${v}`}</Text>
          ))}
          <Text style={[styles.th, { width: 36, textAlign: "center" }]}>SKOR</Text>
          <Text style={[styles.th, { width: 36, textAlign: "center" }]}>TARGET</Text>
        </View>
        {scores.map((s) => {
          const li = s.levelIdx;
          const g = gradeColors(s.levelIdx);
          return (
            <View key={s.code} style={styles.tableRow} wrap={false}>
              <Text style={[styles.td, { width: 92, fontSize: 7.2 }]}>{s.label}</Text>
              {[0, 1, 2, 3, 4, 5].map((v) => (
                <View key={v} style={{ width: 36, alignItems: "center" }}>
                  {li === v ? (
                    <Text
                      style={{
                        fontSize: 7.5,
                        fontFamily: "Arial-Bold",
                        color: "#FFFFFF",
                        backgroundColor: g.color,
                        borderRadius: 3,
                        paddingHorizontal: 7,
                        paddingVertical: 1.5,
                      }}
                    >
                      {String(li)}
                    </Text>
                  ) : (
                    <Text style={{ fontSize: 7.5, color: "#FFFFFF" }}> </Text>
                  )}
                </View>
              ))}
              <Text style={[styles.td, { width: 36, textAlign: "center" }]}>{fmt(s.score)}</Text>
              <Text style={[styles.td, { width: 36, textAlign: "center" }]}>{s.target}</Text>
            </View>
          );
        })}
        <Text style={styles.small}>
          Cara membaca: cari baris domain, lalu lihat kolom level yang berwarna. Sel pada kolom 0 berarti
          praktik belum berjalan, kolom 3 berarti praktik sudah diterapkan konsisten di semua site, kolom 5
          berarti praktik sudah optimizing. Posisi level mengikuti praktik terendah pada domain, sedangkan
          kolom skor berisi rata-rata 4 praktik. Jarak antara kolom level berwarna dan kolom target
          menunjukkan seberapa jauh domain perlu didorong.
        </Text>

        <Text style={styles.h2}>Rubrik Level Maturity</Text>
        <View style={styles.tableHead}>
          <Text style={[styles.th, { width: 34 }]}>LEVEL</Text>
          <Text style={[styles.th, { width: 68 }]}>NAMA</Text>
          <Text style={[styles.th, { flex: 1, paddingRight: 6 }]}>KRITERIA</Text>
          <Text style={[styles.th, { width: 82 }]}>PADANAN</Text>
        </View>
        {LEVELS.map((l, i) => {
          const g = gradeColors(i);
          return (
            <View key={l.value} style={styles.tableRow} wrap={false}>
              <View style={{ width: 34 }}>
                <Chip text={String(l.value)} color={g.color} bg={g.bg} />
              </View>
              <Text style={[styles.td, { width: 68, fontFamily: "Arial-Bold", fontSize: 7.4 }]}>{l.name}</Text>
              <Text style={[styles.td, { flex: 1, paddingRight: 6, fontSize: 7.4 }]}>{l.hint}</Text>
              <Text style={[styles.td, { width: 82, fontSize: 7, color: MUTED }]}>
                {["C2M2 MIL0", "C2M2 MIL1", "C2M2 MIL2", "IEC 62443 ML3", "C2M2 MIL3", "IEC 62443 ML5"][i]}
              </Text>
            </View>
          );
        })}
        <Text style={styles.small}>
          Rubrik ini dipakai penilai saat memberi nilai 0 sampai 5 pada tiap praktik. Level 0 sampai 2
          mengikuti maturity indicator level C2M2, level 3 dan 5 mengikuti maturity level IEC 62443, sedangkan
          level 4 mengacu MIL3 C2M2. Nilai antar praktik dirata-rata menjadi skor domain, lalu skor domain
          dirata-rata menjadi skor total.
        </Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* PRACTICE MATRIX */}
      <Page size="A4" style={styles.page} wrap>
        <SectionHeader eyebrow="BAGIAN 3 (lanjutan)" title="Matriks Praktik dan Rujukan" />
        <Text style={styles.p}>
          C2M2 menilai praktik, bukan hanya hasil akhir. Matriks berikut memuat 40 praktik yang dinilai
          beserta domain dan rujukan standarnya, sehingga pembaca dapat menelusuri asal setiap skor domain.
        </Text>

        <View style={[styles.tableHead, { marginTop: 4 }]}>
          <Text style={[styles.th, { width: 88 }]}>DOMAIN</Text>
          <Text style={[styles.th, { flex: 1, paddingRight: 6 }]}>PRAKTIK YANG DINILAI</Text>
          <Text style={[styles.th, { width: 88 }]}>RUJUKAN</Text>
        </View>
        {DOMAINS.map((d) => (
          <View key={d.code} style={styles.tableRow} wrap={false}>
            <View style={{ width: 88, paddingRight: 4 }}>
              <Text style={{ fontSize: 7.2, fontFamily: "Arial-Bold", color: INK }}>{d.label}</Text>
              <Text style={{ fontSize: 6.4, color: MUTED, marginTop: 1 }}>{d.code}</Text>
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              {d.questions.map((q) => (
                <Text key={q.id} style={{ fontSize: 6.8, color: INK, lineHeight: 1.35, marginBottom: 1 }}>
                  {`\u2022  ${q.id}  ${q.text}`}
                </Text>
              ))}
            </View>
            <Text style={{ width: 88, fontSize: 6.6, color: MUTED }}>{d.fr}</Text>
          </View>
        ))}
        <Text style={styles.small}>
          Setiap praktik dinilai 0 sampai 5 pada kuesioner. Skor domain adalah rata-rata 4 praktik, dan skor
          total adalah rata-rata 10 domain dengan bobot sama. Rujukan pada kolom kanan menunjukkan bagian
          IEC 62443 atau NIST SP 800-82 R3 yang menjadi acuan praktik tersebut.
        </Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* ABOUT OT */}
      <Page size="A4" style={styles.page} wrap>
        <SectionHeader eyebrow="BAGIAN 4" title="Tentang OT" />
        <Text style={styles.p}>{OT_KNOWLEDGE.intro}</Text>

        <Text style={styles.h2}>Perbedaan IT dan OT</Text>
        <View style={styles.tableHead}>
          <Text style={[styles.th, { width: 92 }]}>ASPEK</Text>
          <Text style={[styles.th, { flex: 1, paddingRight: 8 }]}>OT / ICS</Text>
          <Text style={[styles.th, { flex: 1 }]}>IT</Text>
        </View>
        {OT_KNOWLEDGE.comparison.map(([aspek, ot, it]) => (
          <View key={aspek} style={styles.tableRow} wrap={false}>
            <Text style={[styles.td, { width: 92, fontFamily: "Arial-Bold" }]}>{aspek}</Text>
            <Text style={[styles.td, { flex: 1, paddingRight: 8, fontSize: 7.4 }]}>{ot}</Text>
            <Text style={[styles.td, { flex: 1, fontSize: 7.4 }]}>{it}</Text>
          </View>
        ))}

        <Text style={styles.h2}>Sembilan Kelemahan Umum ICS dan Pemetaannya</Text>
        {OT_KNOWLEDGE.weaknesses.map(([name, desc], i) => (
          <View key={name} style={styles.weaknessRow} wrap={false}>
            <Text style={styles.weaknessNum}>{`${i + 1}.`}</Text>
            <View style={styles.weaknessBody}>
              <Text style={styles.weaknessName}>{name}</Text>
              <Text style={styles.weaknessText}>{desc}</Text>
            </View>
          </View>
        ))}

        <Text style={styles.h2}>Mengapa Ini Penting</Text>
        <Text style={styles.p}>{OT_KNOWLEDGE.why}</Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* ANALYSIS PER DOMAIN */}
      <Page size="A4" style={styles.page} wrap>
        <SectionHeader eyebrow="BAGIAN 5" title="Hasil Analisis per Domain" />
        <Text style={styles.p}>
          Setiap domain ditinjau dari tingkat maturity, gap terhadap target, praktik yang belum memenuhi
          target, dan rekomendasi tindakan. Warna garis kiri mengikuti grade maturity domain.
        </Text>

        {scores.map((s) => {
          const domain = domainByCode(s.code);
          const g = gradeColors(s.levelIdx);
          const h = horizonForGap(s.gap);
          const gaps = domain.questions.filter((q) => (state.answers[q.id] ?? 0) < s.target);
          return (
            <View key={s.code} style={[styles.domainCard, { borderLeftWidth: 3, borderLeftColor: g.color }]} wrap={false}>
              <View style={styles.domainHead}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.domainName}>
                    {s.label}{" "}
                    <Text style={{ fontFamily: "Arial", color: MUTED, fontSize: 8 }}>({s.code})</Text>
                  </Text>
                  <Text style={styles.domainMeta}>
                    {s.c2m2}, rujukan {s.fr}, pemetaan {s.iso}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ fontSize: 10, fontFamily: "Arial-Bold", color: INK, marginRight: 6 }}>
                      {fmt(s.score)} / 5
                    </Text>
                    <Chip text={s.level} color={g.color} bg={g.bg} />
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: 3 }}>
                    <Text style={{ fontSize: 6.8, color: MUTED, marginRight: 4 }}>target {s.target}</Text>
                    <Chip text={h.label} color={h.color} bg={h.bg} />
                  </View>
                </View>
              </View>

              <Text style={[styles.finding, { color: "#52525B" }]}>
                {domainComment(s.levelIdx)} {s.gap > 0 ? `Gap terhadap target ${fmt(s.gap)}.` : "Sudah mencapai target."}
              </Text>

              <Text style={styles.labelSmall}>TEMUAN</Text>
              {gaps.length === 0 ? (
                <Text style={styles.finding}>Semua praktik sudah mencapai atau melampaui target.</Text>
              ) : (
                gaps.map((q) => (
                  <Text key={q.id} style={styles.finding}>
                    {`\u2022  ${q.id}  ${q.text} (level ${state.answers[q.id]}, ${
                      LEVELS[state.answers[q.id] ?? 0]?.name ?? ""
                    })`}
                  </Text>
                ))
              )}

              {gaps.length > 0 && (
                <View>
                  <Text style={styles.labelSmall}>REKOMENDASI</Text>
                  {gaps.map((q) => (
                    <Text key={`${q.id}-rec`} style={styles.rec}>
                      {q.rec}
                    </Text>
                  ))}
                </View>
              )}

              {state.notes?.[s.code] || (state.evidence?.[s.code] ?? []).length > 0 ? (
                <View>
                  <Text style={styles.labelSmall}>BUKTI PENDUKUNG</Text>
                  {state.notes?.[s.code] ? (
                    <Text style={styles.finding}>{state.notes[s.code]}</Text>
                  ) : null}
                  {(state.evidence?.[s.code] ?? []).map((ev) => (
                    <Text key={ev.id} style={styles.finding}>
                      {`\u2022  ${ev.name} (${Math.max(1, Math.round(ev.size / 1024))} KB)`}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}

        <PageFooter org={meta.org} />
      </Page>

      {/* CONCLUSION + ROADMAP */}
      <Page size="A4" style={styles.page} wrap>
        <SectionHeader eyebrow="BAGIAN 6" title="Kesimpulan dan Roadmap" />

        <View style={[styles.verdict, { backgroundColor: a.risk.bg, borderLeftColor: a.risk.color }]}>
          <Text style={[styles.verdictLabel, { color: a.risk.color }]}>KESIMPULAN</Text>
          <Text style={styles.verdictTitle}>
            Level {levelName(overall)} dengan kategori risiko {a.risk.label}
          </Text>
        </View>

        {a.conclusionParagraphs.map((p, i) => (
          <Text key={i} style={styles.p}>
            {p}
          </Text>
        ))}

        <Text style={styles.h2}>Roadmap Perbaikan Berdasarkan Gap</Text>
        <View style={styles.tableHead}>
          <Text style={[styles.th, { width: 122 }]}>DOMAIN</Text>
          <Text style={[styles.th, { width: 28 }]}>SKOR</Text>
          <Text style={[styles.th, { width: 30 }]}>TARGET</Text>
          <Text style={[styles.th, { width: 56 }]}>HORIZON</Text>
          <Text style={[styles.th, { flex: 1 }]}>AKSI UTAMA</Text>
        </View>
        {a.roadmap.map(({ domain: s, horizon, action }) => (
          <View key={s.code} style={styles.tableRow} wrap={false}>
            <Text style={[styles.td, { width: 122, fontFamily: "Arial-Bold", fontSize: 7.4 }]}>{s.label}</Text>
            <Text style={[styles.td, { width: 28 }]}>{fmt(s.score)}</Text>
            <Text style={[styles.td, { width: 30 }]}>{s.target}</Text>
            <View style={{ width: 56 }}>
              <Chip text={horizon.label} color={horizon.color} bg={horizon.bg} />
            </View>
            <Text style={{ flex: 1, fontSize: 7, color: "#52525B", lineHeight: 1.35 }}>{action}</Text>
          </View>
        ))}

        <Text style={styles.h2}>Langkah Berikutnya</Text>
        {[
          "Tetapkan pemilik tindak lanjut untuk tiap domain pada roadmap dan sepakati tenggat per horizon.",
          "Masukkan hasil penilaian ke dalam risk register OT agar selaras dengan proses manajemen risiko korporat.",
          "Jalankan evaluasi ulang dengan kuesioner yang sama dalam 6 bulan, lalu bandingkan delta skor per domain.",
        ].map((t, i) => (
          <Text key={i} style={styles.finding}>
            {`\u2022  ${t}`}
          </Text>
        ))}

        <PageFooter org={meta.org} />
      </Page>

      {/* METHODOLOGY */}
      <Page size="A4" style={styles.page}>
        <SectionHeader eyebrow="LAMPIRAN A" title="Metodologi dan Pemetaan Standar" />
        <Text style={styles.p}>
          Struktur penilaian mengikuti 10 domain DOE C2M2 v2.0. Setiap domain dinilai melalui 4 praktik
          dengan skala 0 sampai 5 yang menggabungkan maturity indicator level (MIL 0 sampai 3) C2M2 dan maturity level
          (ML 1 sampai 5) IEC 62443.
        </Text>

        <View style={{ marginTop: 4 }}>
          <View style={styles.tableHead} fixed>
            <Text style={[styles.th, { flex: 1, paddingHorizontal: 3 }]}>DOMAIN</Text>
            <Text style={[styles.th, { flex: 1.5, paddingHorizontal: 3 }]}>DOMAIN C2M2 v2.0</Text>
            <Text style={[styles.th, { flex: 0.9, paddingHorizontal: 3 }]}>RUJUKAN IEC 62443</Text>
            <Text style={[styles.th, { flex: 1.3, paddingHorizontal: 3 }]}>PEMETAAN ISO 27001</Text>
          </View>
          {DOMAINS.map((d) => (
            <View key={d.code} style={styles.tableRow} wrap={false}>
              <Text style={[styles.td, { flex: 1, paddingHorizontal: 3, fontSize: 7 }]}>
                {d.label} ({d.code})
              </Text>
              <Text style={[styles.td, { flex: 1.5, paddingHorizontal: 3, fontSize: 7 }]}>{d.c2m2}</Text>
              <Text style={[styles.td, { flex: 0.9, paddingHorizontal: 3, fontSize: 7 }]}>{d.fr}</Text>
              <Text style={[styles.td, { flex: 1.3, paddingHorizontal: 3, fontSize: 7, color: MUTED }]}>{d.iso}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.h2}>Aturan Penilaian</Text>
        {[
          "Skor praktik 0 sampai 5, skor domain adalah rata-rata 4 praktik, skor total adalah rata-rata 10 domain dengan bobot sama.",
          "Level domain mengikuti praktik terendah dari 4 praktik (prinsip all-or-nothing C2M2): level 0 Belum ada, 1 Initial, 2 Managed, 3 Defined, 4 Measured, 5 Optimizing.",
          "Kategori risiko mengikuti level maturity skor total: level 0 sampai 1 Tinggi, level 2 sampai 3 Sedang, level 4 sampai 5 Rendah. Jumlah domain di bawah target dilaporkan sebagai informasi cakupan.",
          "Gap domain adalah target dikurangi level domain. Horizon perbaikan: gap 1,5 atau lebih masuk 0 sampai 3 bulan, 0,75 sampai di bawah 1,5 masuk 3 sampai 6 bulan, di bawah 0,75 masuk 6 sampai 12 bulan.",
          "Quick win adalah domain dengan gap positif 1 atau kurang dan dapat ditutup dalam satu kuartal.",
        ].map((t, i) => (
          <Text key={i} style={styles.finding}>
            {`\u2022  ${t}`}
          </Text>
        ))}

        <Text style={styles.h2}>Keterbatasan</Text>
        <Text style={styles.small}>
          • C2M2 maturity indicator level bersifat all-or-nothing per level, bukan rata-rata. Skor pada
          laporan ini adalah heuristik untuk menentukan prioritas, bukan hasil asesmen sertifikasi C2M2.{"\n"}
          • Laporan ini tidak menghitung security level IEC 62443-3-3 (SL-T, SL-C, SL-A) dan tidak
          menggantikan asesmen kepatuhan.{"\n"}
          • Seluruh jawaban berasal dari self-assessment dan belum diverifikasi terhadap bukti di lapangan,
          log, atau dokumen pendukung.{"\n"}
          • Referensi: DOE C2M2 v2.0, IEC 62443-2-1, 62443-3-2, 62443-3-3, dan 62443-2-4, serta NIST SP 800-82 R3.
        </Text>

        <PageFooter org={meta.org} />
      </Page>

      {/* APPENDIX */}
      <Page size="A4" style={styles.page} wrap>
        <SectionHeader eyebrow="LAMPIRAN B" title="Jawaban Lengkap" />
        {DOMAINS.map((d) => (
          <View key={d.code} style={{ marginBottom: 9 }}>
            <Text style={{ fontSize: 8.4, fontFamily: "Arial-Bold", color: TEAL, marginBottom: 3 }}>
              {d.label} ({d.code})
            </Text>
            {d.questions.map((q) => {
              const v = state.answers[q.id] ?? 0;
              const g = gradeColors(v);
              return (
                <View key={q.id} style={{ flexDirection: "row", marginBottom: 2.5, alignItems: "flex-start" }} wrap={false}>
                  <Text style={{ width: 38, fontSize: 7, color: MUTED }}>{q.id}</Text>
                  <Text style={{ flex: 1, fontSize: 7.6, lineHeight: 1.35 }}>{q.text}</Text>
                  <Text style={{ width: 16, fontSize: 7.6, textAlign: "right", fontFamily: "Arial-Bold", color: g.color }}>
                    {v}
                  </Text>
                  <Text style={{ width: 62, fontSize: 7, textAlign: "right", color: MUTED }}>{g.name}</Text>
                </View>
              );
            })}
          </View>
        ))}

        <PageFooter org={meta.org} />
      </Page>

      {/* AUDIT TRAIL */}
      <Page size="A4" style={styles.page} wrap>
        <SectionHeader eyebrow="LAMPIRAN C" title="Riwayat Aktivitas Penilaian" />
        <Text style={styles.p}>
          Catatan aktivitas disimpan bersama penilaian agar jejak penyusunan dan persetujuan dapat ditelusuri.
        </Text>
        <View style={[styles.tableHead, { marginTop: 4 }]}>
          <Text style={[styles.th, { width: 96 }]}>WAKTU</Text>
          <Text style={[styles.th, { width: 110 }]}>OLEH</Text>
          <Text style={[styles.th, { flex: 1 }]}>AKTIVITAS</Text>
          <Text style={[styles.th, { flex: 1.2 }]}>KETERANGAN</Text>
        </View>
        {(state.audit ?? []).length === 0 ? (
          <Text style={styles.finding}>Belum ada aktivitas tercatat.</Text>
        ) : (
          (state.audit ?? []).map((ev, i) => (
            <View key={i} style={styles.tableRow} wrap={false}>
              <Text style={[styles.td, { width: 96, fontSize: 7.2 }]}>{ev.at.slice(0, 16).replace("T", " ")}</Text>
              <Text style={[styles.td, { width: 110, fontSize: 7.2 }]}>{ev.by}</Text>
              <Text style={[styles.td, { flex: 1, fontSize: 7.2 }]}>{ev.action}</Text>
              <Text style={[styles.td, { flex: 1.2, fontSize: 7.2, color: MUTED }]}>{ev.detail ?? ""}</Text>
            </View>
          ))
        )}
        <PageFooter org={meta.org} />
      </Page>
    </Document>
  );
}
