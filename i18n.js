/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Register",
"02 — 판정": "02 — Verdict",
"03 — 시스템": "03 — Systems",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"11개 시스템 · 지적 18건": "11 systems · 18 findings",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"HB-기록물관리포털": "HB-Archive portal",
"HB-민원접수": "HB-Civil petitions",
"HB-통합검색": "HB-Unified search",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Pialine 홈": "Pialine home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· 0 external CDNs · static page",
"「개인정보 보호법」 제33조와 시행령 제35조는 공공기관의 개인정보파일 가운데 ① 5만 명 이상의 정보주체에 관한 민감정보 또는 고유식별정보를 처리하는 경우, ② 다른 개인정보파일과 연계해 50만 명 이상이 되는 경우, ③ 100만 명 이상의 정보주체를 처리하는 경우, ④ 평가를 받은 뒤 검색체계 등 운용체계를 변경하는 경우(변경된 부분)를 영향평가 대상으로 둡니다. 이 도구는 정보주체 수·연계 수·민감정보·고유식별정보·변경구분·이전 평가일로 그 네 갈래를 계산하고, 대상인데 ‘미실시·해당없음’으로 적힌 행을 높은 지적으로 봅니다.": "Article 33 of the Personal Information Protection Act and Article 35 of its Enforcement Decree make an assessment mandatory for a public institution's personal data file when ① sensitive or unique identifying information on 50,000 or more data subjects is processed, ② linking with another file brings in 500,000 or more, ③ a million or more data subjects are processed, or ④ the operating system is changed after an assessment (the changed part). This tool computes those four branches from the subject count, linked count, sensitive and unique identifier flags, change type and prior assessment date, and treats a row marked “not done” or “not required” while in scope as a high finding.",
"개인정보 영향평가 대장": "Personal data impact assessment register",
"개인정보 영향평가 대장을 그대로 넣으면 시스템마다 여덟 신호 — 대상 여부, 실시 시점, 평가서의 여섯 항목, 위험요인과 개선조치, 고려사항, 평가기관, 제출 — 를 견주어 평가가 빠졌거나 늦은 시스템을 행 번호로 짚습니다. 5만 명의 민감정보, 연계 50만 명, 100만 명 — 어느 하나에 걸리면 평가는 선택이 아니라 의무이고, 그 결과는 운용 전에 보호위원회로 가야 합니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a personal data impact assessment register as it is: for each system eight signals — whether it is in scope, when the assessment was done, the six items of the report, risks and measures, considerations, the assessor and the submission — are compared, and the systems whose assessment is missing or late are pointed out by row. 50,000 people with sensitive data, 500,000 after linking, or a million records — once any one applies, an assessment is a duty, not a choice, and its result must reach the Protection Commission before launch. The register is neither stored nor sent.",
"개인정보 영향평가 대장을 대상 판정·실시 시점·평가서 항목·위험요인과 개선·고려사항·평가기관·제출·규모 산정의 여덟 신호로 판정하고, 평가가 빠졌거나 늦은 시스템을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a personal data impact assessment register on eight signals — scope, timing, report items, risks and measures, considerations, assessor, submission and size basis — and points out the systems whose assessment is missing or late, by row. It neither stores the register nor sends it anywhere.",
"개인정보 영향평가 판정": "Impact assessment check",
"구축 후 평가": "assessed after build",
"기준": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own register",
"높은 지적": "high findings",
"높음": "High",
"대상": "in scope",
"대상 · 미실시": "in scope · not assessed",
"대상 시스템": "systems in scope",
"대상 판정": "Scope",
"대상은 네 갈래이고, 숫자가 판정한다": "Four branches of scope, decided by numbers",
"대장": "Register",
"대장 넣기로 바로 가기": "Skip to the register",
"대장 열": "register columns",
"대장 파일 고르기": "Choose a register file",
"막대 하나가 시스템 한 건이고, 길이는 그 시스템의 정보주체 수입니다(로그 눈금). 지적이 많은 시스템일수록 위에 섭니다. 표는 시스템마다 대상 여부·평가 상태·시점·제출일과 그 행의 판정을 보여 줍니다 — ‘고침’이 붙은 행은 평가 의무를 지금 설명할 수 없다는 뜻입니다.": "Each bar is one system and its length is that system's number of data subjects (log scale). A system with more findings rises higher. The table shows, for every system, whether it is in scope, its assessment, stage and filing date with that row's verdict — “fix” means the duty cannot be explained today.",
"만든 사람": "Made by",
"머리글 예 — 시스템명, 정보주체수, 민감정보, 고유식별정보, 연계정보주체수, 변경구분, 영향평가, 평가시점, 평가기관, 제출일, 운용시작일, 평가서항목, 위험요인수, 개선조치수, 보유기간, 제3자제공, 이전평가일. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 평가는 실시·미실시·해당없음, 시점은 설계·구축 후 가운데 하나로 적으면 됩니다.": "Header example — system, subjects, sensitive, unique identifier, linked subjects, change, assessment, stage, assessor, submitted, go-live, report items, risks, measures, retention, third party, prior assessment. Column names may differ slightly; absent columns are skipped. Write the assessment as done, not done or not required, and the stage as design or after build.",
"머리글 한 줄과 시스템 한 건마다 한 줄이면 됩니다. 쉼표·탭·엑셀에서 복사한 표를 모두 받습니다. 규모는 인원수로만 적어 주세요 — 이름·연락처·주민등록번호는 이 도구에 넣을 필요가 없고, 넣지 않는 것이 맞습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per system is enough. Commas, tabs and a table copied from a spreadsheet all work. Write the size as a number of people only — names, phone numbers and resident numbers have no place in this tool, and should not be entered. The register is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(시스템 수, 대상 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 대장을 대신 고치지 않고, 개인정보 보호위원회 제출·내부 감사·정보화 사업 심의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many systems, how many in scope, which rules and on what basis. This report does not fix the register; it leaves only the grounds for a filing to the Protection Commission, an internal audit or an IT project review.",
"미실시": "not assessed",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "version",
"보고서": "Report",
"보통": "Medium",
"보통 지적": "medium findings",
"비우기": "Clear",
"사용 안내": "Guide",
"숫자에 조건을 붙여": "Numbers with their conditions",
"시스템": "Systems",
"시스템별 규모와 지적": "Size and findings by system",
"시스템별 대장": "Register by system",
"시점": "Stage",
"시행령 제38조 제2항은 공공기관의 장이 대상 파일을 운용하거나 변경하기 전에 영향평가서를 보호위원회에 제출하도록 정합니다. 평가는 구축 전 단계인 분석·설계 단계에서 실시하는 것이 원칙입니다. 그래서 ‘구축 후·운영 중’으로 적힌 평가와, 제출일이 운용시작일보다 늦은 행을 높은 지적으로 봅니다. 제출일이 비어 있는 대상 시스템도 같은 무게로 봅니다.": "Article 38(2) of the Enforcement Decree requires the head of a public institution to file the assessment report with the Protection Commission before operating or changing an in-scope file. The assessment is meant to be carried out at the analysis and design stage, before build. This tool therefore treats an assessment marked “after build” or “in operation”, and a filing later than go-live, as high findings. An in-scope system with no filing date weighs the same.",
"시행령 제38조 제2항은 영향평가서에 대상·범위, 평가 분야·항목, 위험요인 분석·평가, 조치 내용·개선계획, 평가 결과, 요약을 담도록 합니다. 이 도구는 ‘평가서항목’ 열을 항목 이름으로 읽어 빠진 항목을 짚고, 위험요인 수가 0이거나 위험요인은 있는데 개선조치가 없는 행을 따로 봅니다. 공개(영 제38조 제3항)는 재량이므로 점수에 넣지 않습니다.": "Article 38(2) of the Enforcement Decree requires the report to carry the subject and scope, the fields and items assessed, the risk analysis, the measures taken and the improvement plan, the result, and a summary. This tool reads the report items column by name and points out what is missing, and looks separately at rows with zero risks or with risks but no measures. Publication (Article 38(3)) is discretionary, so it is not scored.",
"신호별 점수는 시스템과 항목마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 시스템의 비율만큼 감점을 적용합니다 — 한 시스템이라도 평가 없이 개인정보를 처리하고 있다면 나머지가 좋아도 그 대장을 근거로 삼을 수 없기 때문입니다. 대상 판정은 시행령 제35조의 네 갈래를 그대로 계산합니다.": "Each signal score sums the pass rate across systems and items. A deduction is then applied for the share of systems carrying a high finding — a register one system processes personal data without an assessment cannot be relied on just because the rest look good. Scope is computed from the four branches of Article 35 of the Enforcement Decree, as written.",
"실시 시점": "Timing",
"심각도 필터": "Severity filter",
"어느 시스템이 대상이고, 어디가 비었나": "Which system is in scope, and where the gap is",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"영향평가 대장을 그대로 넣으세요": "Paste the assessment register as it is",
"영향평가 이행 점수": "Assessment compliance score",
"영향평가를 받았는가": "been assessed",
"운영 중 평가": "assessed in operation",
"이 대장은 평가 의무를 설명할 수 있는가": "Can this register account for the duty",
"이 도구는 대장에 적힌 값만 봅니다. 실제 영향평가서의 분석이 타당한지, 위험요인 수가 제대로 세어졌는지, 지정 평가기관이 그 업무를 수행할 자격을 갖췄는지는 확인하지 못합니다. 평가 대상 판단과 제출 의무는 기관의 개인정보 보호책임자와 보호위원회 안내를 먼저 따르세요. 이 도구는 판정 보조이며 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot judge whether the analysis in an actual report is sound, whether risks were counted correctly, or whether the designated assessor is qualified for the work. For scope and filing duties, follow the institution's privacy officer and the Protection Commission's guidance first. This tool assists a check; it is not legal advice.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Please turn on JavaScript.",
"이 시스템은": "Has this system",
"이번에 바꿀 세 가지": "Three things to change now",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수를 가장 많이 잃은 신호부터 정합니다. 새 평가를 받는 일보다 먼저, 이미 대상인데 평가가 없는 시스템을 찾아 목록에 올리는 것이 순서입니다 — 그 목록이 없으면 예산도 일정도 잡히지 않습니다. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before commissioning a new assessment, put the systems that are already in scope without one on a list — without that list, neither budget nor schedule follows. After fixing, put the same register back in and record how the score moved.",
"정보주체": "Subjects",
"제출일": "Filed",
"주요 섹션": "Main sections",
"지적 18건": "18 findings",
"지적 없음 또는 낮음": "no finding or low",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"평가": "Assessment",
"평가 실시": "assessed",
"평가 없음": "no assessment",
"평가기관": "Assessor",
"평가는 운용 전에 끝나고, 결과는 먼저 제출된다": "The assessment ends before launch, and the result is filed first",
"평가서 항목": "Report items",
"평가서는 여섯 항목을 담고, 위험요인에는 조치가 붙는다": "The report carries six items, and every risk carries a measure",
"표본 · 한빛기록원 2026년 영향평가 대장": "Sample · Hanbit Records Centre, 2026 assessment register",
"표본 — 갖춘 대장": "Sample — a complete register",
"표본 — 평가가 빠진 대장": "Sample — a register with gaps",
"표본 영향평가 대장의 판정 요약": "Verdict summary of the sample register",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Pialine — has this system been assessed";
  var META_EN = {"og:locale": "en_US", "og:title": "Has this system been assessed", "og:description": "Paste a personal data impact assessment register and Pialine judges scope, timing, the six report items, risks and measures, assessor and submission — with the system whose assessment is missing or late pointed out by row. The register is never sent.", "twitter:title": "Pialine — has this system been assessed", "twitter:description": "In scope but never assessed, a report filed after launch, six missing items — by row. In the browser only.", "description": "Judge a personal data impact assessment register on scope, timing, report items, risks and measures, assessor and submission, and see which system's assessment is missing or late, by row. The register never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
