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
} from "@react-pdf/renderer";
import { DOMAINS, LEVELS } from "@/lib/domains";
import {
  computeScores,
  overallScore,
  levelName,
  levelIndex,
  fmt,
  type AssessmentPayload,
  type DomainScore,
} from "@/lib/scoring";
import { axes, labelPos, MAX_LEVEL, polygonPoints, rings } from "@/lib/radar";
import { gradeOf } from "@/lib/theme";

const NAVY = "#0F5257";
const INK = "#14181F";
const MUTED = "#71717A";
const LINE = "#E7E5E4";
const AMBER = "#B45309";

const styles = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 52, paddingHorizontal: 44, fontFamily: "Helvetica", fontSize: 9.5, color: INK },
  footer: { position: "absolute", bottom: 24, left: 44, right: 44, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: MUTED, borderTopWidth: 0.5, borderTopColor: LINE, paddingTop: 6 },
  h1: { fontSize: 17, fontFamily: "Helvetica-Bold", color: INK, marginBottom: 4 },
  h2: { fontSize: 11.5, fontFamily: "Helvetica-Bold", color: NAVY, marginBottom: 8, marginTop: 14 },
  eyebrow: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: NAVY, letterSpacing: 1.2, marginBottom: 6 },
  p: { fontSize: 9.5, lineHeight: 1.5, color: INK, marginBottom: 6 },
  small: { fontSize: 8, color: MUTED, lineHeight: 1.45 },
  coverBand: { backgroundColor: NAVY, padding: 28, borderRadius: 6 },
  coverKicker: { fontSize: 8, color: "#9EC5C7", letterSpacing: 1.6, fontFamily: "Helvetica-Bold", marginBottom: 10 },
  coverTitle: { fontSize: 26, color: "#ffffff", fontFamily: "Helvetica-Bold", lineHeight: 1.15 },
  coverSub: { fontSize: 10, color: "#CFE3E4", marginTop: 10, lineHeight: 1.4 },
  metaRow: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 7 },
  metaKey: { width: 130, fontSize: 8, color: MUTED, letterSpacing: 0.6 },
  metaVal: { flex: 1, fontSize: 10.5, color: INK },
  statRow: { flexDirection: "row", marginBottom: 14 },
  stat: { flex: 1, borderWidth: 0.6, borderColor: LINE, borderRadius: 6, padding: 10, marginRight: 8 },
  statLast: { flex: 1, borderWidth: 0.6, borderColor: LINE, borderRadius: 6, padding: 10 },
  statLabel: { fontSize: 7, color: MUTED, letterSpacing: 0.8, marginBottom: 4 },
  statValue: { fontSize: 18, fontFamily: "Helvetica-Bold", color: INK },
  statHint: { fontSize: 8, color: MUTED, marginTop: 2 },
  legendRow: { flexDirection: "row", justifyContent: "center", marginTop: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", marginHorizontal: 8 },
  legendText: { fontSize: 7.5, color: MUTED, marginLeft: 4 },
  tableHead: { flexDirection: "row", backgroundColor: "#FAFAF9", borderBottomWidth: 0.6, borderBottomColor: LINE, paddingVertical: 6 },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 6 },
  th: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: MUTED, letterSpacing: 0.5 },
  td: { fontSize: 8.5, color: INK },
  colDomain: { flex: 1, paddingHorizontal: 4 },
  colCode: { width: 44, paddingHorizontal: 4 },
  colNum: { width: 42, paddingHorizontal: 4 },
  colLevel: { width: 66, paddingHorizontal: 4 },
  colGap: { width: 44, paddingHorizontal: 4 },
  domainBlock: { borderWidth: 0.6, borderColor: LINE, borderRadius: 6, padding: 12, marginBottom: 10 },
  domainHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  domainName: { fontSize: 11.5, fontFamily: "Helvetica-Bold", color: INK },
  domainMeta: { fontSize: 7.5, color: MUTED, marginTop: 2 },
  domainBadge: { fontSize: 9, fontFamily: "Helvetica-Bold", color: NAVY, textAlign: "right" },
  badgeHint: { fontSize: 7.5, color: MUTED, textAlign: "right", marginTop: 2 },
  labelSmall: { fontSize: 7, fontFamily: "Helvetica-Bold", color: MUTED, letterSpacing: 0.8, marginBottom: 3, marginTop: 6 },
  finding: { fontSize: 8.5, lineHeight: 1.45, color: INK, marginBottom: 3 },
  rec: { fontSize: 8.5, lineHeight: 1.45, color: INK, marginBottom: 5 },
  priorityRow: { flexDirection: "row", marginBottom: 6 },
  priorityNum: { width: 18, fontSize: 9, fontFamily: "Helvetica-Bold", color: NAVY },
  priorityBody: { flex: 1 },
  priorityTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", color: INK },
  priorityText: { fontSize: 8, color: MUTED, lineHeight: 1.45, marginTop: 1 },
  quote: { borderLeftWidth: 2, borderLeftColor: NAVY, paddingLeft: 10, marginTop: 6, marginBottom: 8 },
});

type Props = { state: AssessmentPayload };

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.h1}>{children}</Text>;
}

function TableHeader() {
  return (
    <View style={styles.tableHead} fixed>
      <Text style={[styles.th, styles.colDomain]}>Domain</Text>
      <Text style={[styles.th, styles.colCode]}>Kode</Text>
      <Text style={[styles.th, styles.colNum]}>Skor</Text>
      <Text style={[styles.th, styles.colLevel]}>Level</Text>
      <Text style={[styles.th, styles.colNum]}>Target</Text>
      <Text style={[styles.th, styles.colGap]}>Gap</Text>
    </View>
  );
}

function ScoreTable({ scores }: { scores: DomainScore[] }) {
  return (
    <View>
      <TableHeader />
      {scores.map((s) => (
        <View key={s.code} style={styles.tableRow} wrap={false}>
          <Text style={[styles.td, styles.colDomain]}>{s.label}</Text>
          <Text style={[styles.td, styles.colCode]}>{s.code}</Text>
          <Text style={[styles.td, styles.colNum]}>{fmt(s.score)}</Text>
          <Text style={[styles.td, styles.colLevel, { color: gradeOf(levelIndex(s.score)).color }]}>
            {s.level}
          </Text>
          <Text style={[styles.td, styles.colNum]}>{s.target}</Text>
          <Text style={[styles.td, styles.colGap]}>{s.gap ? fmt(s.gap) : "-"}</Text>
        </View>
      ))}
    </View>
  );
}

const RADAR_W = 480;
const RADAR_H = 400;
const RCX = RADAR_W / 2;
const RCY = 200;
const RR = 126;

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
          <Text
            key={v}
            x={RCX + 3}
            y={RCY - (v / MAX_LEVEL) * RR + 3}
            style={{ fontSize: 6 }}
            fill="#A8A29E"
          >
            {String(v)}
          </Text>
        ))}
        <Polygon points={target} fill="none" stroke={AMBER} strokeWidth={1.4} strokeDasharray="5 3" />
        <Polygon points={current} fill={NAVY} fillOpacity={0.18} stroke={NAVY} strokeWidth={1.8} />
        {scores.map((s, i) => {
          const p = labelPos(i, n, RCX, RCY, RR + 16);
          const isTop = p.dy < 0;
          const y1 = isTop ? p.y - 4 : p.y + 5;
          return (
            <G key={s.code}>
              <Text
                x={p.x}
                y={y1}
                style={{ fontSize: 7.6, fontFamily: "Helvetica-Bold" }}
                fill={INK}
                textAnchor={p.anchor}
              >
                {s.short}
              </Text>
              <Text
                x={p.x}
                y={y1 + 8}
                style={{ fontSize: 6.6 }}
                fill={MUTED}
                textAnchor={p.anchor}
              >
                {`${s.code} \u00b7 ${fmt(s.score)}`}
              </Text>
            </G>
          );
        })}
      </Svg>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <Svg width={26} height={8}>
            <Line x1={0} y1={4} x2={26} y2={4} stroke={NAVY} strokeWidth={1.8} />
          </Svg>
          <Text style={styles.legendText}>Current</Text>
        </View>
        <View style={styles.legendItem}>
          <Svg width={26} height={8}>
            <Line x1={0} y1={4} x2={26} y2={4} stroke={AMBER} strokeWidth={1.4} strokeDasharray="4 3" />
          </Svg>
          <Text style={styles.legendText}>Target</Text>
        </View>
      </View>
    </View>
  );
}

export default function ReportDocument({ state }: Props) {
  const scores = computeScores(state.answers, state.targets);
  const overall = overallScore(scores);
  const sorted = [...scores].sort((a, b) => a.score - b.score);
  const weak = sorted[0];
  const strong = sorted[sorted.length - 1];
  const belowTarget = scores.filter((s) => s.gap > 0);
  const priorities = sorted.slice(0, 3);
  const maxGap = scores.reduce((a, b) => (b.gap > a.gap ? b : a), scores[0]);
  const domainByCode = (code: string) => DOMAINS.find((d) => d.code === code)!;
  const meta = state.meta;

  return (
    <Document
      title={`Laporan Penilaian OT Maturity - ${meta.org || "Organisasi"}`}
      author={meta.assessor || "OT Maturity Assessment"}
      subject="Penilaian maturity keamanan OT berbasis DOE C2M2 v2.0, IEC 62443, dan NIST SP 800-82 R3"
    >
      {/* Cover */}
      <Page size="A4" style={styles.page}>
        <View style={styles.coverBand}>
          <Text style={styles.coverKicker}>LAPORAN PENILAIAN</Text>
          <Text style={styles.coverTitle}>OT Maturity Assessment</Text>
          <Text style={styles.coverSub}>
            10 domain DOE C2M2 v2.0, dipetakan ke IEC 62443 dan NIST SP 800-82 R3
          </Text>
        </View>

        <View style={{ marginTop: 36 }}>
          <Text style={styles.eyebrow}>IDENTITAS PENILAIAN</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>ORGANISASI</Text>
            <Text style={styles.metaVal}>{meta.org || "-"}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>ASET / AREA</Text>
            <Text style={styles.metaVal}>{meta.asset || "-"}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>PENILAI</Text>
            <Text style={styles.metaVal}>
              {meta.assessor || "-"}
              {meta.role ? ` · ${meta.role}` : ""}
            </Text>
          </View>
          {meta.email ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>EMAIL</Text>
              <Text style={styles.metaVal}>{meta.email}</Text>
            </View>
          ) : null}
          {meta.sector ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>SEKTOR INDUSTRI</Text>
              <Text style={styles.metaVal}>{meta.sector}</Text>
            </View>
          ) : null}
          {meta.employees || meta.sites ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>PROFIL ORGANISASI</Text>
              <Text style={styles.metaVal}>
                {[
                  meta.employees ? `${meta.employees} karyawan` : "",
                  meta.sites ? `${meta.sites}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </View>
          ) : null}
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>TANGGAL</Text>
            <Text style={styles.metaVal}>{meta.date}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>SKOR TOTAL</Text>
            <Text style={styles.metaVal}>
              {fmt(overall)} / 5 · {levelName(overall)}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>METODE</Text>
            <Text style={styles.metaVal}>Self-assessment, kuesioner 40 butir</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>PERSETUJUAN DATA</Text>
            <Text style={styles.metaVal}>
              {meta.consent
                ? `Disetujui penilai${meta.consentAt ? ` pada ${meta.consentAt.slice(0, 10)}` : ""}`
                : "-"}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 32 }}>
          <Text style={styles.small}>
            Disusun berdasarkan DOE Cybersecurity Capability Maturity Model (C2M2) v2.0, IEC 62443
            (2-1, 3-2, 3-3, 2-4), dan NIST SP 800-82 R3. Hasil bersifat self-assessment dan tidak
            merupakan hasil asesmen sertifikasi.
          </Text>
        </View>

        <View style={{ marginTop: 28 }}>
          <Text style={styles.eyebrow}>ISI LAPORAN</Text>
          {[
            "Ringkasan eksekutif dan radar diagram",
            "Skor per domain terhadap target",
            "Detail temuan dan rekomendasi per domain",
            "Metodologi dan pemetaan standar",
            "Lampiran jawaban lengkap",
          ].map((item, i) => (
            <Text key={item} style={styles.small}>
              {`${i + 1}.  ${item}`}
            </Text>
          ))}
        </View>

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber }) => `Halaman ${pageNumber}`}
        />
      </Page>

      {/* Executive summary + radar */}
      <Page size="A4" style={styles.page}>
        <SectionTitle>Ringkasan Eksekutif</SectionTitle>
        <Text style={styles.p}>
          Penilaian atas {meta.asset || "aset OT"} menunjukkan skor total {fmt(overall)} dari 5
          dengan level {levelName(overall)}. Skor ini rata-rata dari 10 domain C2M2, masing-masing
          dihitung dari 4 praktik yang dinilai 0-5.
        </Text>
        <Text style={styles.p}>
          Domain terkuat adalah {strong.label} ({fmt(strong.score)}), domain terlemah adalah{" "}
          {weak.label} ({fmt(weak.score)}). Sebanyak {belowTarget.length} dari 10 domain masih di
          bawah target yang ditetapkan.
        </Text>

        <View style={styles.statRow} wrap={false}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>SKOR TOTAL</Text>
            <Text style={styles.statValue}>{fmt(overall)}</Text>
            <Text style={styles.statHint}>dari 5 · {levelName(overall)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>DOMAIN DI BAWAH TARGET</Text>
            <Text style={styles.statValue}>{belowTarget.length}</Text>
            <Text style={styles.statHint}>dari 10 domain</Text>
          </View>
          <View style={styles.statLast}>
            <Text style={styles.statLabel}>GAP TERBESAR</Text>
            <Text style={styles.statValue}>{maxGap.gap > 0 ? fmt(maxGap.gap) : "-"}</Text>
            <Text style={styles.statHint}>
              {maxGap.gap > 0 ? maxGap.label : "Semua domain mencapai target"}
            </Text>
          </View>
        </View>

        <RadarPdf scores={scores} />

        <Text style={styles.h2}>Tiga Prioritas Perbaikan</Text>
        {priorities.map((p, i) => (
          <View key={p.code} style={styles.priorityRow} wrap={false}>
            <Text style={styles.priorityNum}>{i + 1}.</Text>
            <View style={styles.priorityBody}>
              <Text style={styles.priorityTitle}>
                {p.label} — skor {fmt(p.score)} ({p.level}), target {p.target}
              </Text>
              <Text style={styles.priorityText}>{domainByCode(p.code).questions[0].rec}</Text>
            </View>
          </View>
        ))}

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber }) => `OT Maturity Assessment · Halaman ${pageNumber}`}
        />
      </Page>

      {/* Score table */}
      <Page size="A4" style={styles.page}>
        <SectionTitle>Skor per Domain</SectionTitle>
        <Text style={styles.p}>
          Skor domain = rata-rata nilai 4 praktik pada domain tersebut. Gap = target dikurangi
          skor, hanya ditampilkan bila positif.
        </Text>
        <View style={{ marginTop: 8 }}>
          <ScoreTable scores={scores} />
        </View>

        <Text style={styles.h2}>Skala Maturity</Text>
        {LEVELS.map((l) => (
          <View key={l.value} style={{ flexDirection: "row", marginBottom: 3 }}>
            <Text style={{ width: 16, fontSize: 8.5, fontFamily: "Helvetica-Bold", color: NAVY }}>
              {l.value}
            </Text>
            <Text style={{ width: 70, fontSize: 8.5, fontFamily: "Helvetica-Bold" }}>{l.name}</Text>
            <Text style={{ flex: 1, fontSize: 8.5, color: MUTED }}>{l.hint}</Text>
          </View>
        ))}

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber }) => `OT Maturity Assessment · Halaman ${pageNumber}`}
        />
      </Page>

      {/* Domain details */}
      <Page size="A4" style={styles.page} wrap>
        <SectionTitle>Detail per Domain</SectionTitle>
        <Text style={styles.p}>
          Temuan berisi praktik yang belum mencapai target, disertai rekomendasi per praktik.
        </Text>

        {scores.map((s) => {
          const domain = domainByCode(s.code);
          const gaps = domain.questions.filter((q) => (state.answers[q.id] ?? 0) < s.target);
          return (
            <View key={s.code} style={styles.domainBlock} wrap={false}>
              <View style={styles.domainHead}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.domainName}>
                    {s.label} <Text style={{ fontFamily: "Helvetica", color: MUTED, fontSize: 9 }}>({s.code})</Text>
                  </Text>
                  <Text style={styles.domainMeta}>
                    {s.c2m2} · rujukan {s.fr}
                  </Text>
                </View>
                <View>
                  <Text style={styles.domainBadge}>
                    {fmt(s.score)} / 5 · {s.level}
                  </Text>
                  <Text style={styles.badgeHint}>target {s.target}</Text>
                </View>
              </View>

              <Text style={styles.labelSmall}>TEMUAN</Text>
              {gaps.length === 0 ? (
                <Text style={styles.finding}>
                  Semua praktik sudah mencapai atau melampaui target.
                </Text>
              ) : (
                gaps.map((q) => (
                  <Text key={q.id} style={styles.finding}>
                    {`\u2022  ${q.id}  ${q.text} (level ${state.answers[q.id]} — ${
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
            </View>
          );
        })}

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber }) => `OT Maturity Assessment · Halaman ${pageNumber}`}
        />
      </Page>

      {/* Methodology */}
      <Page size="A4" style={styles.page}>
        <SectionTitle>Metodologi dan Pemetaan Standar</SectionTitle>
        <Text style={styles.p}>
          Struktur penilaian mengikuti 10 domain DOE C2M2 v2.0. Setiap domain dinilai melalui 4
          praktik dengan skala 0-5 yang menggabungkan maturity indicator level (MIL 0-3) C2M2 dan
          maturity level (ML 1-5) IEC 62443.
        </Text>

        <View style={{ marginTop: 8 }}>
          <View style={styles.tableHead} fixed>
            <Text style={[styles.th, { flex: 1.1, paddingHorizontal: 4 }]}>Domain</Text>
            <Text style={[styles.th, { flex: 1.4, paddingHorizontal: 4 }]}>Domain C2M2 v2.0</Text>
            <Text style={[styles.th, { flex: 1, paddingHorizontal: 4 }]}>Rujukan IEC 62443</Text>
          </View>
          {DOMAINS.map((d) => (
            <View key={d.code} style={styles.tableRow} wrap={false}>
              <Text style={[styles.td, { flex: 1.1, paddingHorizontal: 4, fontSize: 8 }]}>
                {d.label} ({d.code})
              </Text>
              <Text style={[styles.td, { flex: 1.4, paddingHorizontal: 4, fontSize: 8 }]}>
                {d.c2m2}
              </Text>
              <Text style={[styles.td, { flex: 1, paddingHorizontal: 4, fontSize: 8 }]}>{d.fr}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.h2}>Keterbatasan</Text>
        <Text style={styles.small}>
          • C2M2 maturity indicator level bersifat all-or-nothing per level, bukan rata-rata.
          Skor pada laporan ini adalah heuristik untuk menentukan prioritas, bukan hasil asesmen
          sertifikasi C2M2.{"\n"}
          • Laporan ini tidak menghitung security level IEC 62443-3-3 (SL-T, SL-C, SL-A) dan tidak
          menggantikan asesmen kepatuhan.{"\n"}
          • Seluruh jawaban berasal dari self-assessment dan belum diverifikasi terhadap bukti
          di lapangan, log, atau dokumen pendukung.{"\n"}
          • Referensi: DOE C2M2 v2.0; IEC 62443-2-1, 62443-3-2, 62443-3-3, 62443-2-4; NIST SP
          800-82 R3 (Guide to Operational Technology Security).
        </Text>

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber }) => `OT Maturity Assessment · Halaman ${pageNumber}`}
        />
      </Page>

      {/* Appendix */}
      <Page size="A4" style={styles.page} wrap>
        <SectionTitle>Lampiran: Jawaban Lengkap</SectionTitle>
        {DOMAINS.map((d) => (
          <View key={d.code} style={{ marginBottom: 10 }}>
            <Text style={{ fontSize: 9, fontFamily: "Helvetica-Bold", color: NAVY, marginBottom: 4 }}>
              {d.label} ({d.code})
            </Text>
            {d.questions.map((q) => (
              <View key={q.id} style={{ flexDirection: "row", marginBottom: 3 }} wrap={false}>
                <Text style={{ width: 40, fontSize: 7.5, color: MUTED }}>{q.id}</Text>
                <Text style={{ flex: 1, fontSize: 8, lineHeight: 1.35 }}>{q.text}</Text>
                <Text style={{ width: 26, fontSize: 8, textAlign: "right", fontFamily: "Helvetica-Bold" }}>
                  {state.answers[q.id] ?? 0}
                </Text>
                <Text style={{ width: 70, fontSize: 7.5, textAlign: "right", color: MUTED }}>
                  {LEVELS[state.answers[q.id] ?? 0]?.name ?? ""}
                </Text>
              </View>
            ))}
          </View>
        ))}

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber }) => `OT Maturity Assessment · Halaman ${pageNumber}`}
        />
      </Page>
    </Document>
  );
}
