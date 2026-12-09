import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseTable, parseDate, parseCount, parseFlag, parseAssessed, parseStage, parseItems, toCsv, AXES } from "../assets/pialine.js";
import { sample } from "../data/samples.js";

const TODAY = { today: "2026-12-09T23:59:59+09:00" };

test("표본 — 평가가 빠진 대장: 61.1 D, 시스템 11, 대상 7", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  assert.equal(r.ok, true);
  assert.equal(r.stats.systems, 11);
  assert.equal(r.stats.targets, 7);
  assert.equal(r.stats.assessed, 6);
  assert.equal(r.stats.missing, 3);
  assert.equal(r.score, 61.1);
  assert.equal(r.grade, "D");
  assert.equal(r.band, "poor");
});

test("표본 — 갖춘 대장: 100.0 A+, 지적 0", () => {
  const r = analyze(sample("clean", "ko"), TODAY);
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
});

test("KO·EN 표본이 같은 점수·축·지적을 낸다", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = analyze(sample(kind, "ko"), TODAY);
    const en = analyze(sample(kind, "en"), TODAY);
    assert.equal(en.score, ko.score);
    assert.deepEqual(en.axes, ko.axes);
    assert.deepEqual(en.findings.map((f) => f.code), ko.findings.map((f) => f.code));
    assert.deepEqual(en.findings.map((f) => f.severity), ko.findings.map((f) => f.severity));
    assert.deepEqual(en.rows.map((x) => x.target), ko.rows.map((x) => x.target));
  }
});

test("여덟 축의 배점 합이 100", () => {
  assert.equal(AXES.length, 8);
  assert.equal(AXES.reduce((a, b) => a + b.max, 0), 100);
});

test("대상 판정 — 민감정보 5만, 연계 50만, 100만, 변경 뒤 재평가", () => {
  const head = "시스템명,정보주체수,민감정보,고유식별정보,연계정보주체수,변경구분,영향평가,이전평가일";
  const rows = [
    head,
    "A,49999,예,아니오,0,신규,미실시,—",
    "B,50000,예,아니오,0,신규,미실시,—",
    "C,499999,아니오,아니오,500000,연계,미실시,—",
    "C2,100,아니오,아니오,499999,연계,미실시,—",
    "D,1000000,아니오,아니오,0,신규,미실시,—",
    "E,100,아니오,아니오,0,변경,미실시,2024-05-01",
    "F,100,아니오,아니오,0,유지,미실시,—",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const target = Object.fromEntries(r.rows.map((x) => [x.name, x.target]));
  assert.equal(target.A, false, "49,999명은 문턱 아래");
  assert.equal(target.B, true, "5만 명 이상 민감정보");
  assert.equal(target.C, true, "연계 50만 명");
  assert.equal(target.C2, false, "연계 499,999명");
  assert.equal(target.D, true, "100만 명");
  assert.equal(target.E, true, "평가 뒤 변경");
  assert.equal(target.F, false, "변경도 문턱도 아님");
  const missing = r.findings.filter((f) => f.code === "pia_missing").map((f) => f.records[0]);
  assert.deepEqual(missing.sort(), ["B", "C", "D", "E"]);
});

test("문턱 10% 안은 낮은 지적으로 알린다", () => {
  const rows = [
    "시스템명,정보주체수,민감정보,고유식별정보,연계정보주체수,영향평가",
    "A,45000,예,아니오,0,미실시",
    "B,44999,예,아니오,0,미실시",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const close = r.findings.filter((f) => f.code === "threshold_close").map((f) => f.records[0]);
  assert.deepEqual(close, ["A"]);
});

test("운용 뒤 평가·제출은 높은 지적, 제출일이 없으면 no_submit", () => {
  const rows = [
    "시스템명,정보주체수,민감정보,고유식별정보,영향평가,평가시점,평가기관,제출일,운용시작일,평가서항목,위험요인수,개선조치수",
    "A,60000,예,아니오,실시,구축 후,지정평가원,2026-05-20,2026-04-10,대상·범위;분야·항목;위험요인;조치;결과;요약,3,2",
    "B,60000,예,아니오,실시,설계,지정평가원,—,2026-04-10,대상·범위;분야·항목;위험요인;조치;결과;요약,3,2",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const codes = r.findings.map((f) => [f.code, f.records[0]]);
  assert.ok(codes.some(([c, n]) => c === "pia_late" && n === "A"));
  assert.ok(codes.some(([c, n]) => c === "submit_after_go" && n === "A"));
  assert.ok(codes.some(([c, n]) => c === "no_submit" && n === "B"));
});

test("평가서 항목 누락은 한 건으로 묶고 빠진 이름을 담는다", () => {
  const rows = [
    "시스템명,정보주체수,민감정보,고유식별정보,영향평가,평가시점,평가기관,제출일,운용시작일,평가서항목,위험요인수,개선조치수",
    "A,60000,예,아니오,실시,설계,지정평가원,2026-01-05,2026-04-10,대상·범위;위험요인,2,1",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const f = r.findings.filter((x) => x.code === "item_missing");
  assert.equal(f.length, 1);
  assert.deepEqual(f[0].data.items.sort(), ["action", "field", "result", "summary"]);
});

test("위험요인 0은 높은 지적, 조치 0은 보통 지적", () => {
  const rows = [
    "시스템명,정보주체수,민감정보,고유식별정보,영향평가,평가시점,평가기관,제출일,운용시작일,평가서항목,위험요인수,개선조치수",
    "A,60000,예,아니오,실시,설계,지정평가원,2026-01-05,2026-04-10,대상·범위;분야·항목;위험요인;조치;결과;요약,0,0",
    "B,60000,예,아니오,실시,설계,지정평가원,2026-01-05,2026-04-10,대상·범위;분야·항목;위험요인;조치;결과;요약,4,0",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const sev = Object.fromEntries(r.findings.map((f) => [`${f.code}:${f.records[0]}`, f.severity]));
  assert.equal(sev["no_risk:A"], "high");
  assert.equal(sev["no_action:A"], "med");
  assert.equal(sev["no_action:B"], "med");
});

test("미실시 대상은 항목·위험요인 지적을 쏟지 않는다", () => {
  const rows = [
    "시스템명,정보주체수,민감정보,고유식별정보,영향평가,평가시점,평가기관,제출일,운용시작일,평가서항목,위험요인수,개선조치수,보유기간,제3자제공",
    "A,60000,예,아니오,미실시,—,—,—,2026-04-10,—,—,—,5년,아니오",
    "B,100,아니오,아니오,미실시,—,—,—,2026-04-10,—,—,—,1년,아니오",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const codes = r.findings.map((f) => f.code);
  assert.deepEqual(codes, ["pia_missing"]);
});

test("머리글이 없으면 header 오류, 빈 입력은 empty", () => {
  assert.equal(analyze("", TODAY).error, "empty");
  const r = analyze("시스템명,정보주체수\nA,100", TODAY);
  assert.equal(r.error, "header");
  assert.ok(r.missing.includes("assessed"));
});

test("탭·엑셀 표를 읽고 열 이름 변형을 알아본다", () => {
  const tsv = [
    "시스템\t정보주체\t민감정보\t고유식별정보\t평가여부\t평가시점\t평가기관\t제출일",
    "A\t60000\t예\t아니오\t실시\t설계\t지정평가원\t2026-01-05",
  ].join("\n");
  const p = parseTable(tsv);
  assert.equal(p.ok, true);
  assert.equal(p.rows[0].name, "A");
  assert.equal(p.rows[0].subjectsRaw, "60000");
  assert.equal(p.rows[0].assessedRaw, "실시");
});

test("값 해석 — 날짜·인원·예아니오·시점·평가", () => {
  assert.equal(parseDate("2026. 3. 2."), Date.UTC(2026, 2, 2));
  assert.equal(parseDate("2026-13-01"), null);
  assert.equal(parseCount("1,240,000"), 1240000);
  assert.equal(parseCount("약 12만"), 120000);
  assert.equal(parseCount("—"), null);
  assert.equal(parseFlag("예(건강정보)"), true);
  assert.equal(parseFlag("아니오"), false);
  assert.equal(parseAssessed("not done"), "none");
  assert.equal(parseAssessed("done"), "done");
  assert.equal(parseAssessed("실시"), "done");
  assert.equal(parseStage("구축 후"), "after");
  assert.equal(parseStage("설계"), "before");
  assert.deepEqual(parseItems("대상·범위;분야·항목;위험요인;조치;결과;요약").sort(),
    ["action", "field", "result", "risk", "scope", "summary"]);
});

test("CSV 내보내기 — 머리글과 행 수, KO/EN 머리글", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  const ko = toCsv(r, "ko").trim().split("\n");
  const en = toCsv(r, "en").trim().split("\n");
  assert.equal(ko.length, 12);
  assert.ok(ko[0].startsWith("시스템,"));
  assert.ok(en[0].startsWith("system,"));
  assert.equal(ko[0].split(",").length, en[0].split(",").length);
});

test("점수는 0~100 밖으로 나가지 않는다", () => {
  const rows = [
    "시스템명,정보주체수,민감정보,고유식별정보,영향평가,평가시점,평가기관,제출일,운용시작일,평가서항목,위험요인수,개선조치수",
    ...Array.from({ length: 6 }, (_, i) => `F${i},2000000,예,예,미실시,—,—,—,2026-01-01,—,—,—`),
  ].join("\n");
  const r = analyze(rows, TODAY);
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.equal(r.grade, "F");
});
