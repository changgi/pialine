#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pialine 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Pialine — has this system been assessed",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Has this system been assessed",
        "og:description": "Paste a personal data impact assessment register and Pialine judges scope, timing, the six report items, risks and measures, assessor and submission — with the system whose assessment is missing or late pointed out by row. The register is never sent.",
        "twitter:title": "Pialine — has this system been assessed",
        "twitter:description": "In scope but never assessed, a report filed after launch, six missing items — by row. In the browser only.",
        "description": "Judge a personal data impact assessment register on scope, timing, report items, risks and measures, assessor and submission, and see which system's assessment is missing or late, by row. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Pialine 홈": "Pialine home",
    "개인정보 영향평가 판정": "Impact assessment check",
    "주요 섹션": "Main sections",
    "대장": "Register",
    "판정": "Verdict",
    "시스템": "Systems",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "대장 넣기로 바로 가기": "Skip to the register",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 시스템은": "Has this system",
    "영향평가를 받았는가": "been assessed",
    "개인정보 영향평가 대장을 그대로 넣으면 시스템마다 여덟 신호 — 대상 여부, 실시 시점, 평가서의 여섯 항목, 위험요인과 개선조치, 고려사항, 평가기관, 제출 — 를 견주어 평가가 빠졌거나 늦은 시스템을 행 번호로 짚습니다. 5만 명의 민감정보, 연계 50만 명, 100만 명 — 어느 하나에 걸리면 평가는 선택이 아니라 의무이고, 그 결과는 운용 전에 보호위원회로 가야 합니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a personal data impact assessment register as it is: for each system eight signals — whether it is in scope, when the assessment was done, the six items of the report, risks and measures, considerations, the assessor and the submission — are compared, and the systems whose assessment is missing or late are pointed out by row. 50,000 people with sensitive data, 500,000 after linking, or a million records — once any one applies, an assessment is a duty, not a choice, and its result must reach the Protection Commission before launch. The register is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Try my own register",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "대장 열": "register columns",
    "대상 시스템": "systems in scope",
    "전송": "sent",
    "표본 · 한빛기록원 2026년 영향평가 대장": "Sample · Hanbit Records Centre, 2026 assessment register",
    "11개 시스템 · 지적 18건": "11 systems · 18 findings",
    "지적 18건": "18 findings",
    "대상 판정": "Scope",
    "평가서 항목": "Report items",
    "실시 시점": "Timing",
    "평가기관": "Assessor",
    "HB-기록물관리포털": "HB-Archive portal",
    "대상 · 미실시": "in scope · not assessed",
    "HB-민원접수": "HB-Civil petitions",
    "구축 후 평가": "assessed after build",
    "HB-통합검색": "HB-Unified search",
    "운영 중 평가": "assessed in operation",
    "높은 지적": "high findings",
    "높음": "High",
    "대상": "in scope",
    "미실시": "not assessed",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Register",
    "영향평가 대장을 그대로 넣으세요": "Paste the assessment register as it is",
    "머리글 한 줄과 시스템 한 건마다 한 줄이면 됩니다. 쉼표·탭·엑셀에서 복사한 표를 모두 받습니다. 규모는 인원수로만 적어 주세요 — 이름·연락처·주민등록번호는 이 도구에 넣을 필요가 없고, 넣지 않는 것이 맞습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per system is enough. Commas, tabs and a table copied from a spreadsheet all work. Write the size as a number of people only — names, phone numbers and resident numbers have no place in this tool, and should not be entered. The register is read in the browser only.",
    "개인정보 영향평가 대장": "Personal data impact assessment register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 평가가 빠진 대장": "Sample — a register with gaps",
    "표본 — 갖춘 대장": "Sample — a complete register",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 시스템명, 정보주체수, 민감정보, 고유식별정보, 연계정보주체수, 변경구분, 영향평가, 평가시점, 평가기관, 제출일, 운용시작일, 평가서항목, 위험요인수, 개선조치수, 보유기간, 제3자제공, 이전평가일. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 평가는 실시·미실시·해당없음, 시점은 설계·구축 후 가운데 하나로 적으면 됩니다.": "Header example — system, subjects, sensitive, unique identifier, linked subjects, change, assessment, stage, assessor, submitted, go-live, report items, risks, measures, retention, third party, prior assessment. Column names may differ slightly; absent columns are skipped. Write the assessment as done, not done or not required, and the stage as design or after build.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 평가 의무를 설명할 수 있는가": "Can this register account for the duty",
    "신호별 점수는 시스템과 항목마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 시스템의 비율만큼 감점을 적용합니다 — 한 시스템이라도 평가 없이 개인정보를 처리하고 있다면 나머지가 좋아도 그 대장을 근거로 삼을 수 없기 때문입니다. 대상 판정은 시행령 제35조의 네 갈래를 그대로 계산합니다.": "Each signal score sums the pass rate across systems and items. A deduction is then applied for the share of systems carrying a high finding — a register one system processes personal data without an assessment cannot be relied on just because the rest look good. Scope is computed from the four branches of Article 35 of the Enforcement Decree, as written.",
    "영향평가 이행 점수": "Assessment compliance score",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 시스템 ────────────────────────────────────────────────
    "03 — 시스템": "03 — Systems",
    "어느 시스템이 대상이고, 어디가 비었나": "Which system is in scope, and where the gap is",
    "막대 하나가 시스템 한 건이고, 길이는 그 시스템의 정보주체 수입니다(로그 눈금). 지적이 많은 시스템일수록 위에 섭니다. 표는 시스템마다 대상 여부·평가 상태·시점·제출일과 그 행의 판정을 보여 줍니다 — ‘고침’이 붙은 행은 평가 의무를 지금 설명할 수 없다는 뜻입니다.": "Each bar is one system and its length is that system's number of data subjects (log scale). A system with more findings rises higher. The table shows, for every system, whether it is in scope, its assessment, stage and filing date with that row's verdict — “fix” means the duty cannot be explained today.",
    "평가 실시": "assessed",
    "평가 없음": "no assessment",
    "시스템별 규모와 지적": "Size and findings by system",
    "지적 없음 또는 낮음": "no finding or low",
    "보통 지적": "medium findings",
    "시스템별 대장": "Register by system",
    "정보주체": "Subjects",
    "평가": "Assessment",
    "시점": "Stage",
    "제출일": "Filed",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 바꿀 세 가지": "Three things to change now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 새 평가를 받는 일보다 먼저, 이미 대상인데 평가가 없는 시스템을 찾아 목록에 올리는 것이 순서입니다 — 그 목록이 없으면 예산도 일정도 잡히지 않습니다. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before commissioning a new assessment, put the systems that are already in scope without one on a list — without that list, neither budget nor schedule follows. After fixing, put the same register back in and record how the score moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "문장마다 그 숫자가 나온 조건(시스템 수, 대상 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 대장을 대신 고치지 않고, 개인정보 보호위원회 제출·내부 감사·정보화 사업 심의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many systems, how many in scope, which rules and on what basis. This report does not fix the register; it leaves only the grounds for a filing to the Protection Commission, an internal audit or an IT project review.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "대상은 네 갈래이고, 숫자가 판정한다": "Four branches of scope, decided by numbers",
    "「개인정보 보호법」 제33조와 시행령 제35조는 공공기관의 개인정보파일 가운데 ① 5만 명 이상의 정보주체에 관한 민감정보 또는 고유식별정보를 처리하는 경우, ② 다른 개인정보파일과 연계해 50만 명 이상이 되는 경우, ③ 100만 명 이상의 정보주체를 처리하는 경우, ④ 평가를 받은 뒤 검색체계 등 운용체계를 변경하는 경우(변경된 부분)를 영향평가 대상으로 둡니다. 이 도구는 정보주체 수·연계 수·민감정보·고유식별정보·변경구분·이전 평가일로 그 네 갈래를 계산하고, 대상인데 ‘미실시·해당없음’으로 적힌 행을 높은 지적으로 봅니다.": "Article 33 of the Personal Information Protection Act and Article 35 of its Enforcement Decree make an assessment mandatory for a public institution's personal data file when ① sensitive or unique identifying information on 50,000 or more data subjects is processed, ② linking with another file brings in 500,000 or more, ③ a million or more data subjects are processed, or ④ the operating system is changed after an assessment (the changed part). This tool computes those four branches from the subject count, linked count, sensitive and unique identifier flags, change type and prior assessment date, and treats a row marked “not done” or “not required” while in scope as a high finding.",
    "평가는 운용 전에 끝나고, 결과는 먼저 제출된다": "The assessment ends before launch, and the result is filed first",
    "시행령 제38조 제2항은 공공기관의 장이 대상 파일을 운용하거나 변경하기 전에 영향평가서를 보호위원회에 제출하도록 정합니다. 평가는 구축 전 단계인 분석·설계 단계에서 실시하는 것이 원칙입니다. 그래서 ‘구축 후·운영 중’으로 적힌 평가와, 제출일이 운용시작일보다 늦은 행을 높은 지적으로 봅니다. 제출일이 비어 있는 대상 시스템도 같은 무게로 봅니다.": "Article 38(2) of the Enforcement Decree requires the head of a public institution to file the assessment report with the Protection Commission before operating or changing an in-scope file. The assessment is meant to be carried out at the analysis and design stage, before build. This tool therefore treats an assessment marked “after build” or “in operation”, and a filing later than go-live, as high findings. An in-scope system with no filing date weighs the same.",
    "평가서는 여섯 항목을 담고, 위험요인에는 조치가 붙는다": "The report carries six items, and every risk carries a measure",
    "시행령 제38조 제2항은 영향평가서에 대상·범위, 평가 분야·항목, 위험요인 분석·평가, 조치 내용·개선계획, 평가 결과, 요약을 담도록 합니다. 이 도구는 ‘평가서항목’ 열을 항목 이름으로 읽어 빠진 항목을 짚고, 위험요인 수가 0이거나 위험요인은 있는데 개선조치가 없는 행을 따로 봅니다. 공개(영 제38조 제3항)는 재량이므로 점수에 넣지 않습니다.": "Article 38(2) of the Enforcement Decree requires the report to carry the subject and scope, the fields and items assessed, the risk analysis, the measures taken and the improvement plan, the result, and a summary. This tool reads the report items column by name and points out what is missing, and looks separately at rows with zero risks or with risks but no measures. Publication (Article 38(3)) is discretionary, so it is not scored.",
    "이 도구는 대장에 적힌 값만 봅니다. 실제 영향평가서의 분석이 타당한지, 위험요인 수가 제대로 세어졌는지, 지정 평가기관이 그 업무를 수행할 자격을 갖췄는지는 확인하지 못합니다. 평가 대상 판단과 제출 의무는 기관의 개인정보 보호책임자와 보호위원회 안내를 먼저 따르세요. 이 도구는 판정 보조이며 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot judge whether the analysis in an actual report is sound, whether risks were counted correctly, or whether the designated assessor is qualified for the work. For scope and filing duties, follow the institution's privacy officer and the Protection Commission's guidance first. This tool assists a check; it is not legal advice.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "개인정보 영향평가 대장을 대상 판정·실시 시점·평가서 항목·위험요인과 개선·고려사항·평가기관·제출·규모 산정의 여덟 신호로 판정하고, 평가가 빠졌거나 늦은 시스템을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a personal data impact assessment register on eight signals — scope, timing, report items, risks and measures, considerations, assessor, submission and size basis — and points out the systems whose assessment is missing or late, by row. It neither stores the register nor sends it anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· 0 external CDNs · static page",
    # ── 속성 ─────────────────────────────────────────────────────
    "표본 영향평가 대장의 판정 요약": "Verdict summary of the sample register",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Severity filter",
    # ── 본문 밖 ───────────────────────────────────────────────────
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Please turn on JavaScript.",
}


def main() -> int:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{out.relative_to(ROOT)} — {len(DICT)} keys")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
