/*!
 * samples.js — Pialine 표본 대장 두 벌(KO/EN). 한빛기록원과 시스템·평가기관은 모두 가상이다.
 * 실제 개인정보는 담지 않는다 — 규모는 인원수만, 이름·연락처·주민번호는 쓰지 않는다.
 */

const KO_HEAD = [
  "시스템명", "정보주체수", "민감정보", "고유식별정보", "연계정보주체수", "변경구분",
  "영향평가", "평가시점", "평가기관", "제출일", "운용시작일", "평가서항목",
  "위험요인수", "개선조치수", "보유기간", "제3자제공", "이전평가일",
].join(",");

const KO_BAD = [
  KO_HEAD,
  "HB-기록물관리포털,82400,예(건강정보),아니오,0,신규,미실시,—,—,—,2026-03-02,—,—,—,준영구,아니오,—",
  "HB-민원접수,1240000,아니오,예,0,변경,실시,구축 후,자체,2026-05-20,2026-04-10,대상·범위;분야·항목;위험요인;조치;결과,3,2,3년,예,2024-06-01",
  "HB-인사기록,48200,예,예,0,유지,미실시,—,—,—,2025-01-05,—,—,—,30년,아니오,—",
  "HB-연수생관리,61300,예,예,0,신규,실시,설계,지정평가원,2026-02-10,2026-06-01,대상·범위;분야·항목;위험요인;조치;결과,3,2,5년,아니오,—",
  "HB-유물대장,312000,아니오,아니오,0,유지,실시,설계,자체,2025-11-03,2026-01-02,대상·범위;분야·항목;위험요인;조치;결과;요약,2,1,영구,아니오,—",
  "HB-통합검색,470000,아니오,아니오,520000,연계,실시,운영 중,—,2026-07-01,2026-09-15,대상·범위;분야·항목;위험요인;결과;요약,6,0,3년,아니오,2024-03-01",
  "HB-발간물유통,96000,아니오,아니오,0,신규,해당없음,—,—,—,2026-08-01,—,—,—,5년,아니오,—",
  "HB-영상정보관리,5100000,아니오,아니오,0,신규,미실시,—,—,—,2026-02-20,—,—,—,30일,아니오,—",
  "HB-이동통신연계,약 120000,아니오,아니오,480000,연계,실시,운영 중,—,—,2026-10-01,—,—,—,3년,예,—",
  "HB-성과관리,1050000,아니오,아니오,0,신규,미실시,—,—,—,2026-07-10,—,—,—,5년,아니오,—",
  "HB-출입기록,60500,예(생체정보),아니오,0,신규,실시,설계,지정평가원,2026-05-20,2026-06-01,대상·범위;분야·항목;위험요인,1,0,—,아니오,—",
].join("\n");

const KO_CLEAN = [
  KO_HEAD,
  "HB-기록물관리포털,82400,예(건강정보),아니오,0,신규,실시,설계,지정평가원,2026-01-12,2026-03-02,대상·범위;분야·항목;위험요인;조치;결과;요약,7,6,준영구,아니오,—",
  "HB-민원접수,1240000,아니오,예,0,변경,실시,설계,지정평가원,2026-02-20,2026-04-10,대상·범위;분야·항목;위험요인;조치;결과;요약,9,8,3년,예,2024-06-01",
  "HB-연수생관리,61300,예,예,0,신규,실시,설계,지정평가원,2026-02-10,2026-06-01,대상·범위;분야·항목;위험요인;조치;결과;요약,5,4,5년,아니오,—",
  "HB-유물대장,312000,아니오,아니오,0,유지,미실시,—,—,—,2026-01-02,—,—,—,영구,아니오,—",
  "HB-통합검색,470000,아니오,아니오,520000,연계,실시,설계,지정평가원,2026-07-01,2026-09-15,대상·범위;분야·항목;위험요인;조치;결과;요약,6,5,3년,아니오,2024-03-01",
  "HB-발간물유통,96000,아니오,아니오,0,신규,미실시,—,—,—,2026-08-01,—,—,—,5년,아니오,—",
].join("\n");

const EN_HEAD = [
  "system", "subjects", "sensitive", "unique id", "linked subjects", "change",
  "assessment", "stage", "assessor", "submitted", "go-live", "report items",
  "risks", "measures", "retention", "third party", "prior assessment",
].join(",");

const EN_BAD = [
  EN_HEAD,
  "HB-Archive portal,82400,yes (health),no,0,new,not done,—,—,—,2026-03-02,—,—,—,permanent,no,—",
  "HB-Civil petitions,1240000,no,yes,0,change,done,after build,in-house,2026-05-20,2026-04-10,scope;fields;risks;measures;result,3,2,3 years,yes,2024-06-01",
  "HB-Personnel records,48200,yes,yes,0,keep,not done,—,—,—,2025-01-05,—,—,—,30 years,no,—",
  "HB-Training registry,61300,yes,yes,0,new,done,design,Designated Institute,2026-02-10,2026-06-01,scope;fields;risks;measures;result,3,2,5 years,no,—",
  "HB-Collection catalogue,312000,no,no,0,keep,done,design,in-house,2025-11-03,2026-01-02,scope;fields;risks;measures;result;summary,2,1,permanent,no,—",
  "HB-Unified search,470000,no,no,520000,link,done,operating,—,2026-07-01,2026-09-15,scope;fields;risks;result;summary,6,0,3 years,no,2024-03-01",
  "HB-Publications,96000,no,no,0,new,not required,—,—,—,2026-08-01,—,—,—,5 years,no,—",
  "HB-Video records,5100000,no,no,0,new,not done,—,—,—,2026-02-20,—,—,—,30 days,no,—",
  "HB-Mobile link,about 120000,no,no,480000,link,done,operating,—,—,2026-10-01,—,—,—,3 years,yes,—",
  "HB-Performance records,1050000,no,no,0,new,not done,—,—,—,2026-07-10,—,—,—,5 years,no,—",
  "HB-Access records,60500,yes (biometric),no,0,new,done,design,Designated Institute,2026-05-20,2026-06-01,scope;fields;risks,1,0,—,no,—",
].join("\n");

const EN_CLEAN = [
  EN_HEAD,
  "HB-Archive portal,82400,yes (health),no,0,new,done,design,Designated Institute,2026-01-12,2026-03-02,scope;fields;risks;measures;result;summary,7,6,permanent,no,—",
  "HB-Civil petitions,1240000,no,yes,0,change,done,design,Designated Institute,2026-02-20,2026-04-10,scope;fields;risks;measures;result;summary,9,8,3 years,yes,2024-06-01",
  "HB-Training registry,61300,yes,yes,0,new,done,design,Designated Institute,2026-02-10,2026-06-01,scope;fields;risks;measures;result;summary,5,4,5 years,no,—",
  "HB-Collection catalogue,312000,no,no,0,keep,not done,—,—,—,2026-01-02,—,—,—,permanent,no,—",
  "HB-Unified search,470000,no,no,520000,link,done,design,Designated Institute,2026-07-01,2026-09-15,scope;fields;risks;measures;result;summary,6,5,3 years,no,2024-03-01",
  "HB-Publications,96000,no,no,0,new,not done,—,—,—,2026-08-01,—,—,—,5 years,no,—",
].join("\n");

const SAMPLES = {
  ko: { bad: KO_BAD, clean: KO_CLEAN },
  en: { bad: EN_BAD, clean: EN_CLEAN },
};

export function sample(kind, lang = "ko") {
  const set = SAMPLES[lang === "en" ? "en" : "ko"];
  return set[kind === "clean" ? "clean" : "bad"];
}
