/*!
 * pialine.js — 개인정보 영향평가 대상·이행 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 「개인정보 보호법」 제33조(개인정보 영향평가)와 같은 법 시행령
 * 제35조(영향평가의 대상)·제37조(영향평가 시 고려사항)·제38조(영향평가의 평가기준 등)이다.
 *   · 대상: 5만 명 이상 민감정보·고유식별정보 / 연계 결과 50만 명 이상 /
 *           100만 명 이상 / 평가 뒤 운용체계를 변경한 파일(변경 부분)
 *   · 시점: 운용·변경 전에 영향평가서를 보호위원회에 제출
 *   · 평가서: 대상·범위, 평가 분야·항목, 위험요인 분석·평가, 조치 내용·개선계획, 결과, 요약
 * 이 파일은 대장에 적힌 값만 본다. 공개(영 제38조③)는 재량이므로 감점하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "target", ko: "대상 판정", en: "Scope", max: 20 },
  { key: "timing", ko: "실시 시점", en: "Timing", max: 14 },
  { key: "report", ko: "평가서 항목", en: "Report items", max: 16 },
  { key: "risk", ko: "위험요인·개선", en: "Risks and fixes", max: 14 },
  { key: "consider", ko: "고려사항", en: "Considerations", max: 12 },
  { key: "agency", ko: "평가기관", en: "Assessor", max: 8 },
  { key: "submit", ko: "제출", en: "Submission", max: 10 },
  { key: "size", ko: "규모 산정", en: "Size basis", max: 6 },
];

export const REPORT_ITEMS = [
  { key: "scope", ko: "대상·범위", en: "Subject and scope" },
  { key: "field", ko: "평가 분야·항목", en: "Fields and items" },
  { key: "risk", ko: "위험요인 분석·평가", en: "Risk analysis" },
  { key: "action", ko: "조치·개선계획", en: "Measures and plan" },
  { key: "result", ko: "평가 결과", en: "Result" },
  { key: "summary", ko: "요약", en: "Summary" },
];

const COLS = {
  name: ["시스템명", "시스템", "정보시스템명", "개인정보파일명", "파일명", "name", "system", "systemname", "file"],
  subjects: ["정보주체수", "정보주체", "대상자수", "대상인원", "인원", "subjects", "datasubjects", "people", "count"],
  sensitive: ["민감정보", "민감정보처리", "민감", "sensitive", "sensitiveinfo"],
  unique: ["고유식별정보", "고유식별", "고유식별번호", "unique", "uniqueid", "residentnumber"],
  linked: ["연계정보주체수", "연계수", "연계대상수", "연계규모", "linked", "linkage", "linkedcount", "linkedsubjects", "linkedpeople"],
  change: ["변경구분", "변경", "구분", "change", "kind", "type"],
  assessed: ["영향평가", "평가여부", "평가실시", "실시여부", "assessed", "pia", "assessment"],
  stage: ["평가시점", "시점", "단계", "stage", "phase"],
  agency: ["평가기관", "수행기관", "평가수행", "agency", "assessor", "vendor"],
  submitted: ["제출일", "보호위원회제출일", "평가서제출일", "제출", "submitted", "submitteddate", "filed"],
  goLive: ["운용시작일", "운용일", "서비스개시일", "개시일", "golive", "operation", "launch"],
  items: ["평가서항목", "평가서", "항목", "items", "reportitems", "reportitem", "assessmentitems"],
  risks: ["위험요인수", "위험요인", "위험수", "risks", "riskcount"],
  actions: ["개선조치수", "개선조치", "조치수", "actions", "actioncount", "measures", "measurecount", "remedies"],
  retention: ["보유기간", "보유기간산정", "retention", "retentionperiod"],
  thirdparty: ["제3자제공", "제3자", "제공여부", "thirdparty", "thirdpartyProvision"],
  prior: ["이전평가일", "직전평가일", "종전평가일", "prior", "priordate", "previouspia", "priorassessment", "previousassessment"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
const pct = (bad, total, max) => cut(max * (1 - bad / Math.max(total, 1)), max);
const d1 = (v) => Math.round(v * 10) / 10;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  const pipes = (line.match(/\|/g) || []).length;
  if (pipes > tabs && pipes > commas) return "|";
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim().replace(/^\|/, "").replace(/\|$/, "").trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase().replace(/[\s_\-.]/g, "")));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  const missing = ["name", "assessed"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      name: pick("name"),
      subjectsRaw: pick("subjects"),
      sensitiveRaw: pick("sensitive"),
      uniqueRaw: pick("unique"),
      linkedRaw: pick("linked"),
      changeRaw: pick("change"),
      assessedRaw: pick("assessed"),
      stageRaw: pick("stage"),
      agency: pick("agency"),
      submittedRaw: pick("submitted"),
      goLiveRaw: pick("goLive"),
      itemsRaw: pick("items"),
      risksRaw: pick("risks"),
      actionsRaw: pick("actions"),
      retentionRaw: pick("retention"),
      thirdpartyRaw: pick("thirdparty"),
      priorRaw: pick("prior"),
    });
  }
  return { ok: true, rows, header, map };
}

/* ── 날짜 ───────────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]?\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
  const d = new Date(Date.UTC(y, mo - 1, da));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const pad2 = (n) => String(n).padStart(2, "0");
const dayLabel = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

/* ── 값 해석 ────────────────────────────────────────────────── */
export function parseCount(s) {
  const t = norm(s).replace(/,/g, "").toLowerCase();
  if (!t) return null;
  let m = t.match(/(\d+(?:\.\d+)?)\s*(억|만|천|백)?\s*(명|건|개|people|persons)?/);
  if (!m) return null;
  let v = Number(m[1]);
  if (!Number.isFinite(v)) return null;
  const unit = m[2] || "";
  if (unit === "억") v *= 100000000;
  else if (unit === "만") v *= 10000;
  else if (unit === "천") v *= 1000;
  else if (unit === "백") v *= 100;
  return Math.round(v);
}

const YES = /^(y|yes|o|예|있|해당|처리|포함|true|1|실시|완료|제출|공개)$/i;
const NO = /^(n|no|x|아니오|아니요|없|미해당|미처리|불포함|false|0|미실시|미제출|비공개|해당\s*없음)$/i;

export function parseFlag(s) {
  const t = norm(s);
  if (!t) return null;
  const k = t.replace(/\s+/g, "").toLowerCase();
  if (YES.test(k)) return true;
  if (NO.test(k)) return false;
  if (/^(예|yes|y|true|처리|포함)/i.test(k) || /민감|고유식별/.test(t)) return true;
  if (/^(아니오|아니요|아니|미|없|n|no|false)/i.test(k) || /미처리|불포함|해당\s*없/.test(t)) return false;
  return null;
}

const CHANGE = {
  new: /(신규|새|new|build|구축)/i,
  change: /(변경|개편|고도화|change|upgrade|revision|modif)/i,
  link: /(연계|공유|통합|link|share|integrat)/i,
  keep: /(유지|없음|해당\s*없|keep|none|maintain)/i,
};
export function parseChange(s) {
  const t = norm(s);
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(CHANGE)) if (re.test(t)) return k;
  return "unknown";
}

const ASSESS = {
  done: /^(실시|완료|제출|받음|y|yes|done|completed|filed)$/i,
  none: /^(미실시|미제출|해당\s*없음|해당없음|없음|x|n|no|none|not\s*done|not\s*required|n\/a)$/i,
};
export function parseAssessed(s) {
  const t = norm(s);
  if (!t) return "unknown";
  const k = t.replace(/\s+/g, " ").toLowerCase();
  if (ASSESS.none.test(k) || /미실시|미제출|해당\s*없/.test(t)) return "none";
  if (ASSESS.done.test(k) || /실시|완료|제출|받음/.test(t)) return "done";
  return "unknown";
}

const STAGE = {
  before: /(설계|분석|기획|구축\s*전|사전|before|design|planning|analysis)/i,
  after: /(구축\s*후|완료\s*후|운영\s*중|도입\s*후|after|post|operating|live)/i,
};
export function parseStage(s) {
  const t = norm(s);
  if (!t) return "unknown";
  if (STAGE.after.test(t)) return "after";
  if (STAGE.before.test(t)) return "before";
  return "unknown";
}

export function parseItems(s) {
  const t = norm(s);
  if (!t) return [];
  const parts = t.split(/[;|/·、,+]+/).map((x) => norm(x)).filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const hit = REPORT_ITEMS.find((it) => {
      if (it.ko === p || it.en.toLowerCase() === p.toLowerCase()) return true;
      if (it.key === "scope") return /^(대상|범위|scope|subject|range)$/i.test(p);
      if (it.key === "field") return (/분야|항목/.test(p) && !/위험/.test(p)) || /field|item/i.test(p);
      if (it.key === "risk") return /위험/.test(p) || /risk/i.test(p);
      if (it.key === "action") return /조치|개선/.test(p) || /action|measure|plan|remediat/i.test(p);
      if (it.key === "result") return /결과/.test(p) || /result|finding|outcome/i.test(p);
      if (it.key === "summary") return /요약/.test(p) || /summary/i.test(p);
      return false;
    });
    if (hit && !seen.has(hit.key)) { seen.add(hit.key); out.push(hit.key); }
  }
  return out;
}

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  const checks = { target: 0, timing: 0, report: 0, risk: 0, consider: 0, agency: 0, submit: 0, size: 0 };
  const bad = { target: 0, timing: 0, report: 0, risk: 0, consider: 0, agency: 0, submit: 0, size: 0 };

  const systems = [];

  for (const r of rows) {
    if (!r.name) {
      checks.target += 1;
      bad.target += 1;
      add("name_missing", "med", ["?"], { line: r.line });
      continue;
    }

    const subjects = parseCount(r.subjectsRaw);
    const linked = parseCount(r.linkedRaw);
    const sensitive = parseFlag(r.sensitiveRaw);
    const unique = parseFlag(r.uniqueRaw);
    const change = parseChange(r.changeRaw);
    const assessed = parseAssessed(r.assessedRaw);
    const stage = parseStage(r.stageRaw);
    const submittedMs = parseDate(r.submittedRaw);
    const goLiveMs = parseDate(r.goLiveRaw);
    const priorMs = parseDate(r.priorRaw);
    const items = parseItems(r.itemsRaw);
    const risks = parseCount(r.risksRaw);
    const actions = parseCount(r.actionsRaw);
    const thirdparty = parseFlag(r.thirdpartyRaw);

    /* 대상 판정 — 영 제35조 각 호 */
    const reasons = [];
    if (subjects == null) {
      checks.target += 1;
      bad.target += 1;
      add("subjects_unknown", "med", [r.name], { line: r.line, sample: r.subjectsRaw || "—" });
    } else {
      if ((sensitive === true || unique === true) && subjects >= 50000) reasons.push("sensitive50k");
      if (linked != null && linked >= 500000) reasons.push("linked500k");
      if (subjects >= 1000000) reasons.push("million");
      if (change === "change" && priorMs != null) reasons.push("changedAfterPia");

      checks.target += 1;
      const isTarget = reasons.length > 0;
      if (isTarget && assessed !== "done") {
        bad.target += 1;
        add("pia_missing", "high", [r.name], { line: r.line, reasons, stated: r.assessedRaw || "—" });
      } else if (!isTarget && assessed === "done") {
        add("pia_beyond", "low", [r.name], { line: r.line });
      } else if (isTarget && assessed === "done") {
        /* 이행은 아래 축에서 본다 */
      }
    }

    const isTarget = reasons.length > 0;

    /* 규모 산정 — 수치로 읽히지 않는 표기, 경계 근접 */
    checks.size += 1;
    const sizeBad = subjects == null || /약|여|내외|추정|about|approx/i.test(r.subjectsRaw);
    if (sizeBad) {
      bad.size += 1;
      add("size_approx", "low", [r.name], { line: r.line, sample: r.subjectsRaw || "—" });
    }
    if (subjects != null && (sensitive === true || unique === true) && subjects >= 45000 && subjects < 50000) {
      add("threshold_close", "low", [r.name], { line: r.line, kind: "sensitive", value: subjects, threshold: 50000 });
    }
    if (linked != null && linked >= 450000 && linked < 500000) {
      add("threshold_close", "low", [r.name], { line: r.line, kind: "linked", value: linked, threshold: 500000 });
    }

    /* 고려사항 — 법 제33조③, 영 제37조 */
    checks.consider += 1;
    if (!r.retentionRaw) {
      bad.consider += 1;
      add("retention_missing", "med", [r.name], { line: r.line });
    }
    checks.consider += 1;
    if (sensitive == null && unique == null) {
      bad.consider += 1;
      add("class_unknown", "low", [r.name], { line: r.line });
    }
    checks.consider += 1;
    if (thirdparty == null) {
      bad.consider += 1;
      add("thirdparty_unknown", "low", [r.name], { line: r.line });
    }

    /* 대상이고 평가를 받은 파일만 보는 축 — 미실시는 pia_missing 하나로 충분하다. */
    if (isTarget && assessed === "done") {
      /* 실시 시점 */
      checks.timing += 1;
      if (stage === "after") {
        bad.timing += 1;
        add("pia_late", "high", [r.name], { line: r.line, sample: r.stageRaw });
      } else if (stage === "unknown") {
        bad.timing += 1;
        add("stage_unknown", "med", [r.name], { line: r.line, sample: r.stageRaw || "—" });
      }
      checks.timing += 1;
      if (submittedMs == null) {
        /* 제출이 없으면 시점을 대조할 수 없다 — 제출 축에서 high 로 지적한다. */
      } else if (goLiveMs == null) {
        bad.timing += 1;
        add("go_live_unknown", "low", [r.name], { line: r.line });
      } else if (submittedMs > goLiveMs) {
        bad.timing += 1;
        add("submit_after_go", "high", [r.name], { line: r.line, submitted: dayLabel(submittedMs), golive: dayLabel(goLiveMs) });
      }

      /* 평가서 항목 — 영 제38조② 각 호. 미실시는 pia_missing 하나로만 지적한다. */
      const missingItems = [];
      for (const it of REPORT_ITEMS) {
        checks.report += 1;
        if (!items.includes(it.key)) {
          bad.report += 1;
          missingItems.push(it.key);
        }
      }
      if (missingItems.length) add("item_missing", "med", [r.name], { line: r.line, items: missingItems });

      /* 위험요인·개선 */
      checks.risk += 1;
      if (!risks) {
        bad.risk += 1;
        add("no_risk", "high", [r.name], { line: r.line });
      }
      checks.risk += 1;
      if (!actions) {
        bad.risk += 1;
        add("no_action", "med", [r.name], { line: r.line });
      }

      /* 평가기관 */
      checks.agency += 1;
      if (!r.agency) {
        bad.agency += 1;
        add("agency_missing", "med", [r.name], { line: r.line });
      } else if (/자체|내부|in-?house|self/i.test(r.agency)) {
        bad.agency += 1;
        add("agency_self", "med", [r.name], { line: r.line, sample: r.agency });
      }

      /* 제출 */
      checks.submit += 1;
      if (submittedMs == null) {
        bad.submit += 1;
        add("no_submit", "high", [r.name], { line: r.line, sample: r.submittedRaw || "—" });
      }
    }

    systems.push({
      name: r.name,
      line: r.line,
      subjects,
      linked,
      sensitive,
      unique,
      change,
      changeRaw: r.changeRaw,
      assessed,
      assessedRaw: r.assessedRaw,
      stage,
      stageRaw: r.stageRaw,
      agency: r.agency,
      submitted: submittedMs != null ? dayLabel(submittedMs) : "",
      goLive: goLiveMs != null ? dayLabel(goLiveMs) : "",
      items: items.length,
      risks,
      actions,
      retention: r.retentionRaw,
      thirdparty,
      target: isTarget,
      reasons,
    });
  }

  if (!systems.length) return { ok: false, error: "empty" };

  const axes = {};
  for (const a of AXES) axes[a.key] = pct(bad[a.key], checks[a.key], a.max);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highSystems = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records).filter((n) => systems.some((s) => s.name === n)));
  const penalty = cut(40 * (highSystems.size / Math.max(systems.length, 1)), 40);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const tableRows = systems.map((s) => {
    const local = findings.filter((f) => f.records.includes(s.name));
    const sev = local.some((f) => f.severity === "high") ? "high" : local.some((f) => f.severity === "med") ? "med" : local.length ? "low" : "";
    return { ...s, sev, findings: local.length };
  });

  const bars = [...tableRows].sort((a, b) => b.findings - a.findings || (b.subjects || 0) - (a.subjects || 0) || a.name.localeCompare(b.name));

  const stats = {
    systems: systems.length,
    targets: systems.filter((s) => s.target).length,
    assessed: systems.filter((s) => s.assessed === "done").length,
    missing: systems.filter((s) => s.target && s.assessed !== "done").length,
    returned: findings.filter((f) => f.code === "pia_missing").length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highSystems: highSystems.size,
    rawScore,
    penalty,
    maxSubjects: systems.reduce((m, s) => Math.max(m, s.subjects || 0), 0),
  };

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    stats, systems: bars, rows: tableRows,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["system", "subjects", "scope", "assessment", "stage", "agency", "submitted", "go-live", "report_items", "risks", "measures", "verdict"]
    : ["시스템", "정보주체", "대상", "평가", "시점", "평가기관", "제출일", "운영일", "평가서 항목", "위험요인", "개선조치", "판정"];
  const scope = (s, l) => (s ? (l === "en" ? "in scope" : "대상") : (l === "en" ? "out of scope" : "비대상"));
  const assessed = (s, l) => (s === "done" ? (l === "en" ? "done" : "실시") : s === "none" ? (l === "en" ? "not done" : "미실시") : (l === "en" ? "unknown" : "미상"));
  const verdict = (sev, l) => (sev ? { high: l === "en" ? "fix" : "고침", med: l === "en" ? "check" : "확인", low: l === "en" ? "note" : "참고" }[sev] : (l === "en" ? "ok" : "정상"));
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = r.rows.map((x) => [
    x.name, x.subjects == null ? "" : x.subjects, scope(x.target, lang), assessed(x.assessed, lang),
    x.stageRaw || "", x.agency || "", x.submitted || "", x.goLive || "",
    String(x.items), x.risks == null ? "" : x.risks, x.actions == null ? "" : x.actions, verdict(x.sev, lang),
  ]);
  return [head, ...rows].map((row) => row.map(esc).join(",")).join("\n") + "\n";
}
