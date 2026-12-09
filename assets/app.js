/*!
 * app.js — Pialine 화면. 셈은 pialine.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, REPORT_ITEMS, VERSION, RULE_DATE } from "./pialine.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `시스템 ${NF.format(s.stats.systems)}개 · 대상 ${NF.format(s.stats.targets)} · 평가 실시 ${NF.format(s.stats.assessed)} · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 시스템명과 영향평가 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `신호 점수 합 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 평가서에 적힌 위험요인이 실제 시스템과 맞는지 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    items: REPORT_ITEMS.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    scope: (t) => (t ? "대상" : "비대상"),
    assessed: { done: "실시", none: "미실시", unknown: "미상" },
    code: {
      name_missing: { title: () => "시스템명이 없습니다", text: (d) => `행 ${d.line}에 시스템명이 없습니다. 이름이 없으면 그 평가를 어느 시스템의 근거로 쓸지 알 수 없습니다.` },
      subjects_unknown: { title: () => "정보주체 수를 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 숫자로 적어 주세요. 대상 판정이 이 값에서 나옵니다.` },
      pia_missing: { title: () => "대상인데 평가가 없습니다", text: (d) => `${d.reasons.map((r) => ({ sensitive50k: "민감·고유식별 5만 명 이상", linked500k: "연계 50만 명 이상", million: "100만 명 이상", changedAfterPia: "평가 뒤 운용체계 변경" }[r])).join(" · ")}에 해당하는데 영향평가가 “${d.stated}”로 적혀 있습니다.` },
      pia_beyond: { title: () => "비대상인데 평가를 받았습니다", text: (d) => `행 ${d.line}은 법정 대상이 아닌데 평가를 실시했습니다. 낭비는 아니지만 대상 판정 근거를 함께 남겨 두세요.` },
      size_approx: { title: () => "규모가 어림수입니다", text: (d) => `행 ${d.line}: “${d.sample}”. ‘약’이 붙은 수는 문턱값과 대조할 수 없습니다. 기준일의 정확한 인원을 적으세요.` },
      threshold_close: { title: () => "문턱값에 가깝습니다", text: (d) => `${NF.format(d.value)}명으로 ${d.kind === "linked" ? "연계 문턱" : "민감·고유식별 문턱"} ${NF.format(d.threshold)}명에 10% 안으로 다가섰습니다. 다음 분기 안에 넘을 수 있습니다.` },
      retention_missing: { title: () => "보유기간이 없습니다", text: (d) => `행 ${d.line}에 보유기간이 없습니다. 시행령 제37조가 영향평가에서 고려하도록 정한 사항입니다.` },
      class_unknown: { title: () => "민감정보·고유식별정보 여부가 비었습니다", text: (d) => `행 ${d.line}의 민감정보·고유식별정보 칸을 예·아니오로 적어 주세요. 대상 판정의 첫 갈래입니다.` },
      thirdparty_unknown: { title: () => "제3자 제공 여부가 비었습니다", text: (d) => `행 ${d.line}에 제3자 제공 여부가 없습니다. 법 제33조 제3항이 고려하도록 정한 사항입니다.` },
      pia_late: { title: () => "운용 뒤에 평가했습니다", text: (d) => `행 ${d.line}의 평가 시점이 “${d.sample}”입니다. 영향평가는 분석·설계 단계에서 실시해야 합니다.` },
      stage_unknown: { title: () => "평가 시점을 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 설계·분석 단계인지, 구축 후인지 적어 주세요.` },
      submit_after_go: { title: () => "운용 뒤에 제출했습니다", text: (d) => `제출일(${d.submitted})이 운용시작일(${d.golive})보다 늦습니다(행 ${d.line}). 대상 파일은 운용 전에 제출해야 합니다.` },
      go_live_unknown: { title: () => "운용시작일이 없습니다", text: (d) => `행 ${d.line}에 운용시작일이 없어 제출 시점을 대조할 수 없습니다.` },
      item_missing: { title: () => "평가서 항목이 빠졌습니다", text: (d) => `${d.items.map((k) => REPORT_ITEMS.find((it) => it.key === k).ko).join(" · ")}가 평가서에 없습니다(행 ${d.line}). 시행령 제38조 제2항이 담도록 정한 항목입니다.` },
      no_risk: { title: () => "위험요인 분석이 없습니다", text: (d) => `행 ${d.line}의 위험요인 수가 0입니다. 위험을 세지 않은 평가서는 개선할 것도 남기지 못합니다.` },
      no_action: { title: () => "위험요인에 대한 조치가 없습니다", text: (d) => `행 ${d.line}에 개선조치가 없습니다. 분석한 위험이 그대로 남아 있다는 뜻입니다.` },
      agency_missing: { title: () => "평가기관이 없습니다", text: (d) => `행 ${d.line}에 평가기관이 없습니다. 공공기관은 보호위원회가 지정한 평가기관에 의뢰해야 합니다.` },
      agency_self: { title: () => "지정 평가기관이 아닙니다", text: (d) => `행 ${d.line}의 평가기관이 “${d.sample}”입니다. 보호위원회가 지정한 평가기관인지 확인하세요.` },
      no_submit: { title: () => "보호위원회 제출 기록이 없습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 영향평가서를 제출한 날짜를 남겨야 이행을 설명할 수 있습니다.` },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 붙은 시스템 ${NF.format(d.highSystems)}/${NF.format(d.systems)}개`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 평가서의 위험요인이 실제 시스템과 맞는지 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      target: "정보주체 수와 민감정보·고유식별정보 여부를 먼저 채우세요. 대상인데 ‘해당없음’으로 적힌 시스템은 평가 일정에 올려야 합니다.",
      timing: "대상 시스템의 평가를 운용 전으로 당기고, 제출일을 운용시작일보다 앞에 두세요. 이미 운용 중이면 변경 시점에 재평가하세요.",
      report: "평가서에 빠진 항목(대상·범위, 분야·항목, 위험요인, 조치·개선계획, 결과, 요약)을 채우세요. 요약은 나중에 공개 근거가 됩니다.",
      risk: "위험요인을 세고, 센 위험마다 조치와 담당을 붙이세요. 조치가 없는 위험은 다음 감사에서 그대로 지적됩니다.",
      consider: "보유기간과 민감정보·고유식별정보, 제3자 제공 여부를 적으세요. 시행령 제37조와 법 제33조 제3항이 고려하도록 정한 사항입니다.",
      agency: "평가기관 칸에 보호위원회 지정 평가기관을 적으세요. 자체 평가로 적혀 있으면 의뢰 근거를 함께 남겨야 합니다.",
      submit: "대상 시스템마다 보호위원회 제출일을 남기세요. 제출 기록이 없으면 평가를 했어도 이행을 증명할 수 없습니다.",
      size: "규모는 ‘약’이 아닌 기준일 인원으로 적으세요. 문턱값 근처의 시스템은 다음 분기 인원까지 함께 봐야 합니다.",
    },
    mapNote: (n) => `${NF.format(n)}개`,
    chainNote: (n) => `${NF.format(n)}건`,
    chainHint: (n) => (n ? `${NF.format(n)}개 시스템 행을 보여 줍니다. ‘고침’은 그 행에 높은 지적이 있다는 뜻입니다.` : "—"),
    verdict: { ok: "정상", high: "고침", med: "확인", low: "참고" },
    band: {
      ready: "평가 의무를 설명할 수 있는 대장 — 남은 것은 평가서 내용 확인",
      partial: "손볼 자리가 있는 대장 — 대상과 시점부터",
      poor: "평가가 비어 있는 대장 — 대상 목록과 일정부터",
    },
    headers: { name: "시스템", subjects: "정보주체", scope: "대상", assessed: "평가", stage: "시점", submitted: "제출일", verdict: "판정" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.systems[0];
      return [
        `시스템 ${NF.format(r.stats.systems)}개를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
        `그 가운데 법정 대상은 ${NF.format(r.stats.targets)}개이고, 평가를 실시한 시스템은 ${NF.format(r.stats.assessed)}개, 대상인데 평가가 없는 시스템은 ${NF.format(r.stats.missing)}개입니다. 지적이 가장 많은 시스템은 ${top ? `${top.name}(${NF.format(top.findings)}건)` : "없음"}입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 신호 점수 합 ${d1(r.stats.rawScore)}점에서 높은 지적이 붙은 시스템 ${NF.format(r.stats.highSystems)}개의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        lost.length ? `가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ")}입니다.` : "잃은 신호가 없습니다.",
        "이 도구는 대장에 적힌 값만 봅니다. 평가서의 분석이 타당한지, 위험요인 수가 제대로 세어졌는지는 확인하지 못합니다. 기준은 「개인정보 보호법」 제33조와 시행령 제35조(대상)·제37조(고려사항)·제38조(평가기준과 평가서)입니다.",
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.systems)} systems · ${NF.format(s.stats.targets)} in scope · ${NF.format(s.stats.assessed)} assessed · rules ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No system and assessment column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `signal total ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking whether the risks written in the report match the real system.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    items: REPORT_ITEMS.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    scope: (t) => (t ? "in scope" : "out of scope"),
    assessed: { done: "Done", none: "Not done", unknown: "Unknown" },
    code: {
      name_missing: { title: () => "No system name", text: (d) => `Line ${d.line} has no system name. Without one, the assessment cannot be tied to a system.` },
      subjects_unknown: { title: () => "The number of data subjects cannot be read", text: (d) => `Line ${d.line}: “${d.sample}”. Write a number. Scope is decided from this value.` },
      pia_missing: { title: () => "In scope, but never assessed", text: (d) => `Scope covers this file — ${d.reasons.map((r) => ({ sensitive50k: "50,000+ data subjects with sensitive or unique identifiers", linked500k: "500,000+ after linking", million: "1,000,000+ data subjects", changedAfterPia: "a system change after assessment" }[r])).join(" · ")} — yet the assessment reads “${d.stated}”.` },
      pia_beyond: { title: () => "Assessed although out of scope", text: (d) => `Line ${d.line} is not a statutory case, yet was assessed. That is not waste, but keep the scope reasoning beside it.` },
      size_approx: { title: () => "The size is an approximation", text: (d) => `Line ${d.line}: “${d.sample}”. An approximate number cannot be compared with a threshold. Write the count on the reference date.` },
      threshold_close: { title: () => "Close to a threshold", text: (d) => `${NF.format(d.value)} subjects is within 10% of the ${d.kind === "linked" ? "linking" : "sensitive"} threshold of ${NF.format(d.threshold)}. It may cross next quarter.` },
      retention_missing: { title: () => "No retention period", text: (d) => `Line ${d.line} has no retention period. Article 37 of the Enforcement Decree requires it to be considered.` },
      class_unknown: { title: () => "Sensitive or unique identifier is blank", text: (d) => `Fill the sensitive and unique identifier columns on line ${d.line} with yes or no. That is the first branch of scope.` },
      thirdparty_unknown: { title: () => "Third-party provision is blank", text: (d) => `Line ${d.line} does not say whether personal data is provided to a third party. Article 33(3) requires it to be considered.` },
      pia_late: { title: () => "Assessed after launch", text: (d) => `The assessment stage on line ${d.line} reads “${d.sample}”. An assessment belongs in analysis and design.` },
      stage_unknown: { title: () => "The assessment stage cannot be read", text: (d) => `Line ${d.line}: “${d.sample}”. Say whether it was design, analysis or after build.` },
      submit_after_go: { title: () => "Submitted after launch", text: (d) => `The submission on ${d.submitted} is later than the go-live on ${d.golive} (line ${d.line}). In-scope files must be filed before operation.` },
      go_live_unknown: { title: () => "No go-live date", text: (d) => `Line ${d.line} has no go-live date, so submission timing cannot be compared.` },
      item_missing: { title: () => "Report items are missing", text: (d) => `${d.items.map((k) => REPORT_ITEMS.find((it) => it.key === k).en).join(" · ")} ${d.items.length > 1 ? "are" : "is"} missing from the report (line ${d.line}). Article 38(2) requires them.` },
      no_risk: { title: () => "No risk analysis", text: (d) => `Line ${d.line} records zero risks. A report that counts no risk cannot leave anything to improve.` },
      no_action: { title: () => "No measure for the risks", text: (d) => `Line ${d.line} records no measure. The risks that were analysed are still open.` },
      agency_missing: { title: () => "No assessor", text: (d) => `Line ${d.line} names no assessor. A public institution must commission an institute designated by the Protection Commission.` },
      agency_self: { title: () => "Not a designated assessor", text: (d) => `The assessor on line ${d.line} is “${d.sample}”. Check whether it is designated by the Protection Commission.` },
      no_submit: { title: () => "No record of submission", text: (d) => `Line ${d.line}: “${d.sample}”. Record the date the report was filed; without it, the duty cannot be shown.` },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highSystems)} of ${NF.format(d.systems)} systems carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking whether the risks in the report match the real system.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      target: "Fill the subject count and the sensitive and unique identifier columns first. A system marked out of scope but in scope belongs on the assessment schedule.",
      timing: "Move in-scope assessments before launch and file before go-live. If it is already running, re-assess at the point of change.",
      report: "Fill the missing report items — subject and scope, fields and items, risks, measures and plan, result, summary. The summary becomes the basis for publication.",
      risk: "Count the risks and give each one a measure and an owner. A risk without a measure is flagged again at the next audit.",
      consider: "Record retention, sensitive and unique identifier use, and third-party provision — Article 37 of the Decree and Article 33(3) of the Act require them to be considered.",
      agency: "Name an assessor designated by the Protection Commission. If it was done in-house, keep the grounds for that decision.",
      submit: "Record the filing date for every in-scope system. Without it, an assessment cannot be shown to have happened.",
      size: "Write the count on the reference date, not an approximation. For systems near a threshold, follow next quarter's count too.",
    },
    mapNote: (n) => `${NF.format(n)} systems`,
    chainNote: (n) => `${NF.format(n)} rows`,
    chainHint: (n) => (n ? `${NF.format(n)} system rows shown. “Fix” means that row carries a high finding.` : "—"),
    verdict: { ok: "ok", high: "fix", med: "check", low: "note" },
    band: {
      ready: "A register that can account for the duty — what remains is the content of the reports",
      partial: "A register with places to fix — scope and timing first",
      poor: "A register with gaps — the in-scope list and a schedule first",
    },
    headers: { name: "System", subjects: "Subjects", scope: "Scope", assessed: "Assessment", stage: "Stage", submitted: "Filed", verdict: "Verdict" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.systems[0];
      return [
        `${NF.format(r.stats.systems)} systems were judged on eight signals, rules ${r.ruleDate}.`,
        `Of these, ${NF.format(r.stats.targets)} are in scope, ${NF.format(r.stats.assessed)} have been assessed, and ${NF.format(r.stats.missing)} are in scope without an assessment. The system with most findings is ${top ? `${top.name} (${NF.format(top.findings)})` : "none"}.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From a signal total of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of systems with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        lost.length ? `The signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ")}.` : "No signal lost points.",
        "This tool sees only the values written in the register. It cannot judge whether the analysis in a report is sound or whether risks were counted correctly. The rules follow Articles 33 of the Personal Information Protection Act and Articles 35, 37 and 38 of its Enforcement Decree.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-systems", "#k-targets", "#k-assessed", "#k-missing"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#chain-note").textContent = "—";
  $("#chain-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderSystems(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 4).join(", ");
      where.textContent = `${list2}${f.records.length > 4 ? ` +${f.records.length - 4}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

const fmtCount = (n) => (n == null ? "—" : NF.format(n));

function renderSystems(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.systems.length);
  const max = Math.max(1000, ...r.systems.map((p) => p.subjects || 0));
  for (const p of r.systems) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = p.sev === "high" ? "tight" : p.sev === "med" ? "watch" : "ok";
    el.title = `${p.name} · ${fmtCount(p.subjects)}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = p.name;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    const ratio = p.subjects ? Math.log10(p.subjects) / Math.log10(max) : 0.04;
    fill.style.width = `${Math.max(2, Math.min(100, ratio * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${p.sev ? t.verdict[p.sev] : t.verdict.ok} · ${p.findings}`;
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-systems").textContent = NF.format(r.stats.systems);
  $("#k-targets").textContent = NF.format(r.stats.targets);
  $("#k-assessed").textContent = NF.format(r.stats.assessed);
  $("#k-missing").textContent = NF.format(r.stats.missing);

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.rows.length);
  $("#chain-hint").textContent = t.chainHint(r.rows.length);
  for (const d of r.rows) {
    const cells = [
      [d.name, "name"],
      [fmtCount(d.subjects), d.subjects == null ? "bad" : "num"],
      [t.scope(d.target), d.target ? "ok" : ""],
      [t.assessed[d.assessed] || "—", d.assessed === "none" && d.target ? "bad" : d.assessed === "done" ? "ok" : ""],
      [d.stageRaw || "—", ""],
      [d.submitted || "—", d.submitted ? "" : (d.target ? "bad" : "")],
      [d.sev ? t.verdict[d.sev] : t.verdict.ok, d.sev === "high" ? "bad" : d.sev ? "" : "ok"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "num") td.className = "num";
      else if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Personal data impact assessment — Pialine" : "개인정보 영향평가 판정 — Pialine"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("pialine-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("pialine-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
