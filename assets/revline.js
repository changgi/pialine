/*!
 * revline.js — 문서 개정·배포 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 「행정업무의 운영 및 혁신에 관한 규정」(약칭 행정업무규정) 제6조(문서의 성립 및
 * 효력 발생)·제10조(문서의 결재)·제11조(문서의 등록 등)·제17조(결재받은 문서의 수정)와
 * 「공공기록물 관리에 관한 법률 시행령」 제20조(생산등록번호), ISO 9001:2015 7.5.3
 * (문서화된 정보의 관리 — 배포·접근·검색·사용, 변경 통제, 보존과 처분)이다.
 * 이 파일은 대장에 적힌 값만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "reg", ko: "등록·번호", en: "Register", max: 12 },
  { key: "revseq", ko: "개정 번호", en: "Revision line", max: 12 },
  { key: "revorder", ko: "개정일 정합", en: "Revision dates", max: 12 },
  { key: "approval", ko: "승인", en: "Approval", max: 14 },
  { key: "effective", ko: "시행", en: "Effective date", max: 14 },
  { key: "distribution", ko: "배포 통제", en: "Distribution", max: 14 },
  { key: "withdrawal", ko: "폐지·회수", en: "Withdrawal", max: 12 },
  { key: "review", ko: "검토 주기", en: "Review cycle", max: 10 },
];

const COLS = {
  docNo: ["문서번호", "문서관리번호", "관리번호", "문서코드", "docno", "docid", "document", "documentno", "documentid", "number"],
  title: ["문서명", "제목", "문서제목", "title", "documenttitle", "name"],
  revision: ["개정번호", "개정", "판", "판본", "버전", "revision", "rev", "version"],
  revisionDate: ["개정일", "개정일자", "제정일", "개정날짜", "revisiondate", "revdate", "date"],
  approvalDate: ["승인일", "승인일자", "결재일", "결재일자", "approvaldate", "approved"],
  approver: ["승인자", "결재자", "승인권자", "approver", "approvedby", "signer"],
  effectiveDate: ["시행일", "시행일자", "발효일", "배포일", "effectivedate", "effective", "issued"],
  status: ["상태", "구분", "문서상태", "status", "state"],
  distribution: ["배포처", "배포", "배포대상", "배포부서", "distribution", "distributed", "audience"],
  collectedDate: ["회수일", "회수일자", "폐기일", "수거일", "collecteddate", "collected", "retired"],
  reviewCycle: ["검토주기", "검토기간", "재검토주기", "reviewcycle", "reviewperiod", "cycle"],
  reviewedDate: ["검토일", "최근검토일", "검토일자", "revieweddate", "reviewed", "lastreviewed"],
  reason: ["개정사유", "사유", "변경사유", "개정이유", "reason", "change", "note"],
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
  return out.map((v) => v.trim());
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
  const missing = ["docNo", "revision", "revisionDate", "status"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      docNo: pick("docNo"),
      title: pick("title"),
      revisionRaw: pick("revision"),
      revisionDateRaw: pick("revisionDate"),
      approvalDateRaw: pick("approvalDate"),
      approver: pick("approver"),
      effectiveDateRaw: pick("effectiveDate"),
      statusRaw: pick("status"),
      distribution: pick("distribution"),
      collectedDateRaw: pick("collectedDate"),
      reviewCycleRaw: pick("reviewCycle"),
      reviewedDateRaw: pick("reviewedDate"),
      reason: pick("reason"),
    });
  }
  return { ok: true, rows, header, map };
}

/* ── 날짜 ───────────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?/);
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

const todayMs = (opts) => {
  const t = Date.parse(opts && opts.today ? opts.today : "2026-12-09T23:59:59+09:00");
  return Number.isFinite(t) ? t : Date.parse("2026-12-09T23:59:59+09:00");
};

/* ── 개정번호 ───────────────────────────────────────────────── */
export function parseRevision(s) {
  const t = norm(s);
  if (!t) return null;
  let m = t.match(/(\d+)(?:\s*[.\-]\s*0+)?\s*(?:차|판|호|개정)?/);
  if (m) {
    const n = Number(m[1]);
    if (Number.isFinite(n)) return { num: n, label: t };
  }
  m = t.match(/(?:rev\.?|제|v)?\s*([A-Za-z])\s*(?:차|판|호)?/i);
  if (m) {
    const code = m[1].toUpperCase().charCodeAt(0) - 64;
    if (code > 0 && code <= 26) return { num: code, label: t };
  }
  return null;
}

/* ── 상태 ───────────────────────────────────────────────────── */
const ST = {
  active: /(시행|유효|현행|in\s*force|active|current|effective)/i,
  withdrawn: /(폐지|구본|효력\s*상실|withdrawn|obsolete|retired|superseded)/i,
  announced: /(예고|공고|입법예고|announced|noticed|pending)/i,
  draft: /(초안|작성\s*중|draft|in\s*preparation)/i,
};
export function parseStatus(s) {
  const t = norm(s);
  if (ST.withdrawn.test(t)) return "withdrawn";
  if (ST.active.test(t)) return "active";
  if (ST.announced.test(t)) return "announced";
  if (ST.draft.test(t)) return "draft";
  return "unknown";
}

export function parseCycle(s) {
  const t = norm(s);
  const m = t.match(/(\d+)\s*(개월|달|month|months|년|year|years)/i);
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  const months = /년|year/.test(unit) ? n * 12 : n;
  return months > 0 ? months : null;
}

const addMonths = (ms, months) => {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const mo = d.getUTCMonth() + months;
  return Date.UTC(y, mo, d.getUTCDate());
};

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const today = todayMs(opts);
  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  /* ── 행 해석 ─────────────────────────────────────────────── */
  const docs = new Map();
  const revisions = [];
  const checks = { reg: 0, revseq: 0, revorder: 0, approval: 0, effective: 0, distribution: 0, withdrawal: 0, review: 0 };
  const bad = { reg: 0, revseq: 0, revorder: 0, approval: 0, effective: 0, distribution: 0, withdrawal: 0, review: 0 };

  for (const r of rows) {
    checks.reg += 1;
    if (!r.docNo) {
      bad.reg += 1;
      add("doc_missing_no", "med", ["?"], { line: r.line });
      continue;
    }
    if (!docs.has(r.docNo)) docs.set(r.docNo, { docNo: r.docNo, title: r.title, rows: [] });
    const doc = docs.get(r.docNo);
    if (r.title && !doc.title) doc.title = r.title;
    doc.rows.push(r);

    const rev = parseRevision(r.revisionRaw);
    checks.revseq += 1;
    if (!rev) {
      bad.revseq += 1;
      add("rev_unreadable", "high", [r.docNo], { line: r.line, sample: r.revisionRaw || "—" });
    }
    checks.revorder += 1;
    const revMs = parseDate(r.revisionDateRaw);
    if (revMs == null) {
      bad.revorder += 1;
      add("rev_date_invalid", "high", [r.docNo], { line: r.line, sample: r.revisionDateRaw || "—" });
    }
    const status = parseStatus(r.statusRaw);
    if (status === "unknown") add("status_unknown", "low", [r.docNo], { line: r.line, sample: r.statusRaw || "—" });

    revisions.push({
      docNo: r.docNo, title: r.title, line: r.line,
      rev, revLabel: r.revisionRaw || "—", revMs,
      approvalMs: parseDate(r.approvalDateRaw), approver: r.approver,
      effectiveMs: parseDate(r.effectiveDateRaw), effectiveRaw: r.effectiveDateRaw,
      status, statusRaw: r.statusRaw,
      distribution: r.distribution, collectedMs: parseDate(r.collectedDateRaw),
      cycle: parseCycle(r.reviewCycleRaw), reviewedMs: parseDate(r.reviewedDateRaw),
      reason: r.reason,
    });
  }

  if (!revisions.some((x) => x.revMs != null)) return { ok: false, error: "empty" };

  /* 문서번호 하나에 문서명이 여럿 */
  for (const doc of docs.values()) {
    const names = [...new Set(doc.rows.map((r) => r.title).filter(Boolean))];
    checks.reg += 1;
    if (names.length > 1) {
      bad.reg += 1;
      add("doc_name_conflict", "med", [doc.docNo], { n: names.length, names: names.slice(0, 3).join(" / ") });
    }
  }

  /* 한 문서 안의 순서 */
  const byDoc = new Map();
  for (const rv of revisions) {
    if (!byDoc.has(rv.docNo)) byDoc.set(rv.docNo, []);
    byDoc.get(rv.docNo).push(rv);
  }

  for (const [docNo, list] of byDoc) {
    const sorted = [...list].sort((a, b) => {
      if (a.revMs != null && b.revMs != null && a.revMs !== b.revMs) return a.revMs - b.revMs;
      const an = a.rev ? a.rev.num : -1;
      const bn = b.rev ? b.rev.num : -1;
      return an - bn;
    });

    /* 개정번호 중복·건너뜀 */
    const seen = new Map();
    for (const rv of sorted) {
      if (!rv.rev) continue;
      checks.revseq += 1;
      if (seen.has(rv.rev.num)) {
        bad.revseq += 1;
        add("rev_dup", "high", [docNo], { rev: rv.revLabel, line: rv.line, firstLine: seen.get(rv.rev.num) });
      } else {
        seen.set(rv.rev.num, rv.line);
      }
    }
    const nums = [...seen.keys()].sort((a, b) => a - b);
    if (nums.length > 1) {
      for (let i = 1; i < nums.length; i++) {
        if (nums[i] - nums[i - 1] > 1) {
          checks.revseq += 1;
          bad.revseq += 1;
          add("rev_gap", "med", [docNo], { from: nums[i - 1], to: nums[i] });
        }
      }
    }

    /* 개정일 역전 */
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const cur = sorted[i];
      if (prev.revMs == null || cur.revMs == null) continue;
      checks.revorder += 1;
      if (cur.revMs < prev.revMs) {
        bad.revorder += 1;
        add("rev_date_inverted", "high", [docNo], { rev: cur.revLabel, date: dayLabel(cur.revMs), prevDate: dayLabel(prev.revMs), line: cur.line });
      }
    }

    const active = sorted.filter((x) => x.status === "active");
    const latestActive = active.length ? active[active.length - 1] : null;

    for (const rv of sorted) {
      /* 승인 */
      if (rv.revMs != null) {
        checks.approval += 1;
        if (!rv.approver || rv.approvalMs == null) {
          bad.approval += 1;
          add("approval_missing", "high", [docNo], { rev: rv.revLabel, line: rv.line, what: !rv.approver ? "approver" : "date" });
        }
      }

      /* 시행일 */
      if (rv.status === "active") {
        checks.effective += 1;
        if (rv.effectiveMs == null) {
          bad.effective += 1;
          add("effective_missing", "med", [docNo], { rev: rv.revLabel, line: rv.line });
        } else {
          if (rv.approvalMs != null && rv.effectiveMs < rv.approvalMs) {
            bad.effective += 1;
            add("effective_before_approval", "high", [docNo], { rev: rv.revLabel, date: dayLabel(rv.effectiveMs), approval: dayLabel(rv.approvalMs), line: rv.line });
          }
          if (rv.revMs != null && rv.effectiveMs < rv.revMs) {
            bad.effective += 1;
            add("effective_before_revision", "high", [docNo], { rev: rv.revLabel, date: dayLabel(rv.effectiveMs), revision: dayLabel(rv.revMs), line: rv.line });
          }
        }

        /* 배포 */
        checks.distribution += 1;
        if (!rv.distribution) {
          bad.distribution += 1;
          add("distribution_missing", "med", [docNo], { rev: rv.revLabel, line: rv.line });
        }
        if (latestActive && rv !== latestActive && rv.distribution && rv.collectedMs == null) {
          checks.distribution += 1;
          bad.distribution += 1;
          add("stale_distributed", "high", [docNo], { rev: rv.revLabel, latest: latestActive.revLabel, line: rv.line });
        }
      }

      /* 폐지·회수 */
      if (rv.status === "withdrawn") {
        checks.withdrawal += 1;
        if (rv.collectedMs == null) {
          bad.withdrawal += 1;
          add("withdrawal_uncollected", "high", [docNo], { rev: rv.revLabel, line: rv.line });
        }
      }

      /* 개정 사유 */
      if (rv.rev && rv.rev.num >= 1 && !rv.reason) {
        add("reason_missing", "low", [docNo], { rev: rv.revLabel, line: rv.line });
      }
    }

    /* 폐지 뒤에 새 개정 */
    const withdrawn = sorted.filter((x) => x.status === "withdrawn" && x.revMs != null);
    if (withdrawn.length) {
      const lastWithdraw = withdrawn[withdrawn.length - 1];
      for (const rv of sorted) {
        if (rv.revMs != null && rv.revMs > lastWithdraw.revMs && rv.status !== "withdrawn") {
          checks.withdrawal += 1;
          bad.withdrawal += 1;
          add("revision_after_withdrawal", "high", [docNo], { rev: rv.revLabel, date: dayLabel(rv.revMs), withdrawn: dayLabel(lastWithdraw.revMs), line: rv.line });
        }
      }
    }

    /* 검토 주기 — 아직 시행 중인 최신본만. 문서 전체가 폐지되었으면 검토 대상이 아니다. */
    const maxRev = sorted[sorted.length - 1];
    const closed = maxRev && maxRev.status === "withdrawn";
    if (latestActive && latestActive.revMs != null && !closed) {
      checks.review += 1;
      const cycle = latestActive.cycle || 12;
      const anchor = Math.max(latestActive.revMs, latestActive.reviewedMs || 0);
      const due = addMonths(anchor, cycle);
      if (today > due) {
        bad.review += 1;
        const months = Math.floor((today - due) / (30.44 * 86400000));
        add("review_overdue", "med", [docNo], { rev: latestActive.revLabel, due: dayLabel(due), months: Math.max(1, months), cycle, line: latestActive.line });
      }
    }
  }

  const axes = {};
  for (const a of AXES) axes[a.key] = pct(bad[a.key], checks[a.key], a.max);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highDocs = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records).filter((r) => byDoc.has(r)));
  const penalty = cut(45 * (highDocs.size / Math.max(byDoc.size, 1)), 45);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  /* ── 표에 그릴 개정 행 ───────────────────────────────────── */
  const tableRows = [];
  for (const [docNo, list] of byDoc) {
    const sorted = [...list].sort((a, b) => (a.revMs ?? 0) - (b.revMs ?? 0) || (a.rev ? a.rev.num : 0) - (b.rev ? b.rev.num : 0));
    for (const rv of sorted) {
      const local = findings.filter((f) => f.records.includes(docNo) && f.data && f.data.line === rv.line);
      const sev = local.some((f) => f.severity === "high") ? "high" : local.some((f) => f.severity === "med") ? "med" : local.length ? "low" : "";
      tableRows.push({
        docNo, title: (docs.get(docNo) || {}).title || "",
        rev: rv.revLabel, revNum: rv.rev ? rv.rev.num : -1,
        date: rv.revMs != null ? dayLabel(rv.revMs) : "—",
        effective: rv.effectiveMs != null ? dayLabel(rv.effectiveMs) : "",
        status: rv.status, statusRaw: rv.statusRaw,
        distribution: rv.distribution, sev,
      });
    }
  }
  tableRows.sort((a, b) => a.docNo.localeCompare(b.docNo) || a.revNum - b.revNum);

  const docBars = [...byDoc.entries()].map(([docNo, list]) => {
    const local = findings.filter((f) => f.records.includes(docNo));
    return {
      docNo,
      title: (docs.get(docNo) || {}).title || "",
      revisions: list.length,
      high: local.some((f) => f.severity === "high"),
      med: local.some((f) => f.severity === "med"),
      findings: local.length,
      last: list.reduce((m, rv) => Math.max(m, rv.revMs || 0), 0),
    };
  }).sort((a, b) => b.findings - a.findings || b.revisions - a.revisions || a.docNo.localeCompare(b.docNo));

  const stats = {
    docs: byDoc.size,
    revisions: revisions.length,
    active: revisions.filter((x) => x.status === "active").length,
    withdrawn: revisions.filter((x) => x.status === "withdrawn").length,
    distributed: revisions.filter((x) => x.status === "active" && x.distribution).length,
    overdue: findings.filter((f) => f.code === "review_overdue").length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highDocs: highDocs.size,
    rawScore,
    penalty,
  };

  const lastDate = revisions.reduce((m, rv) => Math.max(m, rv.revMs || 0), 0);

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    stats, docs: docBars, rows: tableRows,
    lastRevision: lastDate ? dayLabel(lastDate) : null,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["document", "title", "revision", "revision_date", "effective_date", "status", "distribution", "verdict"]
    : ["문서번호", "문서명", "개정", "개정일", "시행일", "상태", "배포처", "판정"];
  const stName = (s) => (lang === "en"
    ? { active: "in force", withdrawn: "withdrawn", announced: "announced", draft: "draft", unknown: "unknown" }[s]
    : { active: "시행", withdrawn: "폐지", announced: "예고", draft: "초안", unknown: "미상" }[s]);
  const lab = (sev, l) => (l === "en"
    ? { high: "fix", med: "check", low: "note" }[sev]
    : { high: "고침", med: "확인", low: "참고" }[sev]);
  const verdict = (sev) => (sev ? lab(sev, lang) : (lang === "en" ? "ok" : "정상"));
  const rows = r.rows.map((x) => [
    x.docNo, x.title, x.rev, x.date, x.effective, stName(x.status), x.distribution, verdict(x.sev),
  ]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head, ...rows].map((r2) => r2.map(esc).join(",")).join("\n") + "\n";
}
