import { mkdir, writeFile, copyFile, readFile, readdir, stat, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

const dist = "dist";
const siteName = "지역 부동산 가격지도";
const baseUrl = "https://regional-property-prices.pages.dev";

let regions = [
  ["seoul", "gangnam", "서울 강남구", "24.8억", "186건", "+1.9%", "재건축 기대와 대형 단지 거래가 함께 움직이는 핵심 시장", "강남구는 전용 84㎡ 기준 고가 거래가 꾸준히 확인되는 지역입니다. 단지별 가격 차이가 크기 때문에 평균 가격만 보기보다 거래 단지, 준공 연식, 학군, 지하철 접근성을 함께 확인해야 합니다."],
  ["seoul", "mapo", "서울 마포구", "14.2억", "142건", "+0.8%", "도심 접근성과 한강 생활권 수요가 동시에 반영되는 지역", "마포구는 공덕, 아현, 상암 등 생활권별 성격이 뚜렷합니다. 업무지구 접근성이 강한 단지는 가격 방어력이 높고, 구축 단지는 리모델링 기대에 따라 거래 편차가 나타납니다."],
  ["seoul", "seongdong", "서울 성동구", "16.5억", "128건", "+1.2%", "한강변과 업무지구 접근성이 가격 프리미엄을 만드는 시장", "성동구는 성수, 옥수, 금호 생활권의 가격 흐름이 다르게 나타납니다. 한강 조망, 신축 여부, 지하철 접근성에 따라 같은 면적에서도 거래가격 차이가 크게 벌어집니다."],
  ["gyeonggi", "bundang", "경기 성남시 분당구", "13.7억", "205건", "+1.4%", "1기 신도시 정비 기대와 판교 접근성이 만나는 시장", "분당구는 정자동, 수내동, 서현동 등 역세권 단지의 가격 흐름이 안정적입니다. 1기 신도시 정비 기대감과 판교 업무지구 접근성이 주요 가격 변수로 작용합니다."],
  ["busan", "haeundae", "부산 해운대구", "9.8억", "174건", "+0.6%", "해변 생활권과 신축 브랜드 단지가 가격을 견인하는 지역", "해운대구는 마린시티, 센텀, 좌동 생활권의 가격대가 뚜렷하게 나뉩니다. 바다 조망과 신축 브랜드 단지는 부산 내에서도 높은 가격대를 유지합니다."],
  ["daegu", "suseong", "대구 수성구", "7.3억", "119건", "-0.3%", "학군과 생활 인프라가 장기 수요를 만드는 대구 핵심 지역", "수성구는 대구에서 학군과 주거 선호도가 높은 지역입니다. 최근 거래는 선별적으로 이뤄지고 있으며, 신축과 구축의 가격 격차를 확인하는 것이 중요합니다."]
].map(([province, slug, name, price, deals, change, headline, summary]) => ({ province, slug, name, price, deals, change, headline, summary }));

const generatedDataPath = "src/data/generated/apt-trades.json";
if (existsSync(generatedDataPath)) {
  const generated = JSON.parse(await readFile(generatedDataPath, "utf8"));
  const byKey = new Map(generated.regions.map((region) => [`${region.province}/${region.slug}`, region]));
  regions = regions.map((region) => {
    const live = byKey.get(`${region.province}/${region.slug}`);
    if (!live) return region;
    return {
      ...region,
      price: live.averageDealAmountText,
      deals: `${live.transactionCount}건`,
      headline: `${live.dealMonth} 실거래 ${live.transactionCount}건 기준`,
      summary: `${region.name}의 ${live.dealMonth} 아파트 매매 실거래 평균은 ${live.averageDealAmountText}입니다. 전용 84㎡ 평균은 ${live.area84AverageText}이며, 실제 거래 신고 정정이나 계약 해제에 따라 수치는 달라질 수 있습니다.`
    };
  });
}

const insights = [
  ["seoul-apartment-volume-price-gap", "서울 아파트 거래량은 줄었는데 가격은 버틴 지역들", "최근 서울 주요 지역의 거래량과 매매가 흐름을 함께 보며 가격 방어력이 나타나는 이유를 정리했습니다.", ["서울 아파트 시장은 거래량과 가격이 항상 같은 방향으로 움직이지 않습니다. 거래가 줄어도 핵심 입지의 선호 단지는 가격이 유지되는 경우가 많습니다.", "특히 강남구, 성동구, 마포구처럼 직주근접과 생활 인프라가 동시에 강한 지역은 매수 대기 수요가 두텁습니다.", "단지별 준공 연식, 역 접근성, 조망, 학군 등 조건을 함께 확인해야 가격 흐름을 더 정확하게 읽을 수 있습니다."]],
  ["why-84-square-meter-matters", "전용 84㎡ 가격 흐름이 부동산 시장에서 중요한 이유", "국민 평형으로 불리는 전용 84㎡가 지역별 가격 비교에서 자주 쓰이는 이유를 설명합니다.", ["전용 84㎡는 실수요자와 갈아타기 수요가 모두 관심을 갖는 면적대입니다.", "같은 84㎡라도 신축 여부, 단지 규모, 역세권, 학군, 조망, 주차 환경에 따라 가격 차이가 큽니다."]],
  ["busan-haeundae-price-map", "부산 해운대구 매매가는 왜 생활권별 차이가 클까", "마린시티, 센텀, 좌동 생활권의 가격 차이를 만드는 요소를 살펴봅니다.", ["해운대구는 바다 조망, 상업시설, 교통, 학교, 단지 연식에 따라 가격대가 크게 나뉩니다.", "지역별 매매가를 비교할 때는 생활권 단위로 나누어 최근 거래와 면적대별 가격을 함께 확인하는 방식이 유용합니다."]],
  ["new-build-old-build-gap", "신축과 구축 아파트 가격 차이가 커지는 지역의 공통점", "신축 선호가 강해지는 지역에서 어떤 조건이 가격 격차를 만드는지 정리합니다.", ["최근 주요 도시에서는 같은 동네 안에서도 신축과 구축의 가격 차이가 크게 나타납니다.", "재건축 가능성, 역세권, 학군, 대지지분이 좋은 구축은 별도의 기대감이 가격에 반영될 수 있습니다."]],
  ["bundang-first-new-town", "분당 매매가를 볼 때 1기 신도시 정비 기대를 함께 봐야 하는 이유", "분당구 가격 흐름에 정비 기대와 판교 접근성이 어떤 영향을 주는지 살펴봅니다.", ["분당구는 1기 신도시 대표 지역으로, 주거 선호도와 정비 기대가 함께 가격에 반영됩니다.", "판교 업무지구 접근성도 중요한 변수입니다."]],
  ["daegu-suseong-school-district", "대구 수성구 가격을 움직이는 학군과 신축 선호", "수성구 아파트 매매가에서 학군과 신축 단지 선호가 어떤 역할을 하는지 정리합니다.", ["대구 수성구는 학군 수요가 가격을 설명하는 중요한 요소입니다.", "최근에는 신축 브랜드 단지와 구축 단지의 가격 차이도 눈에 띕니다."]]
].map(([slug, title, description, body]) => ({ slug, title, description, body }));

const guides = [
  ["how-to-read-actual-transaction-price", "실거래가란 무엇인가", "부동산 실거래가의 의미, 신고 기준, 가격 해석 시 주의할 점을 정리했습니다."],
  ["asking-price-vs-transaction-price", "호가와 실거래가의 차이", "매도자가 부르는 가격과 실제 거래 가격이 왜 다른지 설명합니다."],
  ["transaction-volume-meaning", "거래량이 가격 흐름에 주는 의미", "부동산 시장에서 거래량을 가격과 함께 봐야 하는 이유를 정리했습니다."],
  ["exclusive-area-vs-supply-area", "전용면적과 공급면적 차이", "아파트 면적 표기에서 자주 헷갈리는 전용면적과 공급면적을 설명합니다."],
  ["why-prices-differ-in-same-district", "같은 구 안에서도 가격 차이가 나는 이유", "동일 행정구역 안에서 아파트 가격이 크게 달라지는 요인을 설명합니다."],
  ["how-to-compare-regions", "지역 비교를 할 때 봐야 할 생활 인프라", "아파트 가격 비교에서 교통, 학교, 상권, 일자리 접근성을 함께 봐야 하는 이유를 정리했습니다."],
  ["data-delay-and-correction", "실거래가 공개 시점과 정정 가능성", "실거래가 데이터가 공개되는 과정과 해제, 정정 가능성을 설명합니다."],
  ["statistics-vs-individual-deals", "부동산 통계와 개별 거래의 차이", "평균 가격과 개별 거래 가격을 다르게 해석해야 하는 이유를 설명합니다."]
].map(([slug, title, description]) => ({
  slug,
  title,
  description,
  body: [
    `${title}는 부동산 가격 데이터를 읽을 때 반드시 이해해야 하는 기본 개념입니다.`,
    description,
    "가격 정보는 단일 숫자보다 기준일, 거래 건수, 면적, 입지 조건을 함께 볼 때 더 정확하게 해석할 수 있습니다."
  ]
}));

const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const regionPath = (r) => `/regions/${r.province}/${r.slug}/`;
const card = (href, title, text) => `<a class="card" href="${href}"><h3>${esc(title)}</h3><p>${esc(text)}</p></a>`;

function layout({ title, description, path, content, jsonLd = "" }) {
  const fullTitle = title === siteName ? title : `${title} | ${siteName}`;
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${baseUrl}${path}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${baseUrl}/og-default.svg">
  <meta name="twitter:card" content="summary_large_image">
  <title>${esc(fullTitle)}</title>
  ${jsonLd}
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header><a class="brand" href="/"><span>집</span>${siteName}</a><nav><a href="/regions/">지역별 매매가</a><a href="/insights/">부동산 흐름</a><a href="/guides/">가이드</a><a href="/data-source/">데이터 출처</a></nav></header>
  <main>${content}</main>
  <footer><div><strong>${siteName}</strong><p>공공 데이터와 자체 가공 기준을 바탕으로 지역별 부동산 매매 가격 흐름을 정리합니다.</p></div><nav><a href="/about/">소개</a><a href="/contact/">문의</a><a href="/privacy/">개인정보처리방침</a><a href="/terms/">이용약관</a><a href="/disclaimer/">면책고지</a></nav></footer>
</body>
</html>`;
}

async function writePage(path, html) {
  const file = join(dist, path, path.endsWith("/") ? "index.html" : "");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, "utf8");
}

const css = `:root{--bg:#f7faf9;--surface:#fff;--soft:#edf7f5;--ink:#16211f;--muted:#5e6c68;--line:#d9e5e2;--accent:#0f766e;--shadow:0 18px 45px rgba(20,39,36,.08);font-family:Inter,Pretendard,"Malgun Gothic",system-ui,sans-serif}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);line-height:1.65}a{text-decoration:none;color:inherit}header{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;gap:24px;align-items:center;min-height:68px;padding:0 clamp(20px,4vw,56px);border-bottom:1px solid var(--line);background:rgba(247,250,249,.92);backdrop-filter:blur(14px)}nav{display:flex;gap:18px;flex-wrap:wrap;color:var(--muted)}.brand{display:flex;gap:10px;align-items:center;font-weight:800}.brand span{display:grid;place-items:center;width:36px;height:36px;border-radius:8px;background:var(--accent);color:white}.container{width:min(1120px,calc(100% - 40px));margin:auto}.hero{padding:clamp(48px,8vw,88px) 0 36px}.hero-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,.9fr);gap:36px}.eyebrow{margin:0 0 10px;color:var(--accent);font-size:14px;font-weight:800}h1,h2,h3{margin:0;line-height:1.25;letter-spacing:0}h1{font-size:clamp(34px,5vw,58px);max-width:780px}h2{font-size:clamp(24px,3vw,34px)}p{margin:0}.lead{max-width:720px;margin-top:18px;color:var(--muted);font-size:18px}.section{padding:42px 0}.section-head{display:flex;justify-content:space-between;align-items:end;gap:18px;margin-bottom:20px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.two{grid-template-columns:repeat(2,minmax(0,1fr))}.card{display:grid;gap:13px;min-height:100%;padding:22px;border:1px solid var(--line);border-radius:8px;background:var(--surface);box-shadow:var(--shadow)}.card:hover{border-color:var(--accent)}.metric{display:grid;gap:4px}.metric span,.muted,.card p{color:var(--muted)}.metric strong{font-size:28px}.button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin-top:28px;padding:0 18px;border-radius:8px;background:var(--accent);color:white;font-weight:700}.tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.tag{padding:5px 9px;border-radius:999px;background:var(--soft);color:#0b5f59;font-size:13px;font-weight:700}.table{overflow-x:auto;border:1px solid var(--line);border-radius:8px;background:white}table{width:100%;min-width:560px;border-collapse:collapse}th,td{padding:13px 16px;border-bottom:1px solid var(--line);text-align:left}th{background:#f1f6f5;color:var(--muted)}article{display:grid;gap:20px;max-width:780px;font-size:18px}footer{display:flex;justify-content:space-between;gap:24px;padding:34px clamp(20px,4vw,56px);background:#10201d;color:#f6fffd}footer p,footer nav{color:#c5d8d4}@media(max-width:840px){header,footer{align-items:flex-start;flex-direction:column;padding-top:14px;padding-bottom:14px}.hero-grid,.grid,.two{grid-template-columns:1fr}}`;

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await writeFile(join(dist, "styles.css"), css, "utf8");
await copyPublic("public", dist);
await writeFile(join(dist, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: https://regional-property-prices.pages.dev/sitemap.xml\n", "utf8");

await writePage("/", layout({
  title: "전국 지역별 부동산 매매가 흐름",
  description: "서울, 경기, 부산, 대구 주요 지역의 아파트 매매 실거래 흐름과 지역별 가격 해설을 제공합니다.",
  path: "/",
  jsonLd: `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: siteName, url: baseUrl })}</script>`,
  content: `<section class="hero"><div class="container hero-grid"><div><p class="eyebrow">지역별 실거래 흐름 데이터</p><h1>전국 주요 지역 부동산 매매가를 데이터와 해설로 확인하세요</h1><p class="lead">평균 매매가, 거래량, 면적대별 가격, 최근 거래 사례를 함께 정리해 지역 가격 흐름을 쉽게 읽을 수 있게 구성했습니다.</p><a class="button" href="/regions/">지역별 매매가 보기</a></div><div class="card"><p class="eyebrow">오늘의 요약</p><div class="metric"><span>분석 지역</span><strong>${regions.length}곳</strong></div><p class="muted">실제 배포 전 공공데이터 API와 공식 출처 기준으로 업데이트할 수 있습니다.</p></div></div></section>${section("주요 지역 가격 흐름", regions.map((r) => card(regionPath(r), r.name, `${r.price} · ${r.change} · ${r.headline}`)).join(""))}${section("최근 인사이트", insights.slice(0,3).map((a) => card(`/insights/${a.slug}/`, a.title, a.description)).join(""))}${section("부동산 가이드", guides.slice(0,3).map((a) => card(`/guides/${a.slug}/`, a.title, a.description)).join(""))}`
}));

await writePage("/regions/", layout({
  title: "지역별 아파트 매매가",
  description: "서울, 경기, 부산, 대구 주요 지역의 아파트 평균 매매가, 거래량, 면적대별 가격 흐름을 확인하세요.",
  path: "/regions/",
  content: hero("지역별 매매가", "지역별 아파트 매매가 흐름", "각 지역 상세 페이지에서 평균 매매가, 최근 거래, 면적대별 가격, 지역 해설을 함께 볼 수 있습니다.") + section("전체 지역", regions.map((r) => card(regionPath(r), r.name, `${r.price} · ${r.deals} · ${r.change}`)).join(""))
}));

for (const r of regions) {
  await writePage(regionPath(r), layout({
    title: `${r.name} 아파트 매매가 실거래 흐름`,
    description: `${r.name} 아파트 매매 실거래가, 평균 매매가, 거래량, 면적대별 가격 흐름을 데이터와 해설로 정리했습니다.`,
    path: regionPath(r),
    jsonLd: `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Dataset", name: `${r.name} 아파트 매매가 실거래 흐름`, description: r.summary })}</script>`,
    content: hero("업데이트 2026-05-25", `${r.name} 아파트 매매가 실거래 흐름`, r.headline) + `<section class="section"><div class="container grid"><div class="card metric"><span>평균 매매가</span><strong>${r.price}</strong></div><div class="card metric"><span>최근 거래</span><strong>${r.deals}</strong></div><div class="card metric"><span>3개월 변동</span><strong>${r.change}</strong></div></div></section><section class="section"><div class="container two grid"><article><h2>${r.name} 가격 해설</h2><p>${r.summary}</p><p>평균 매매가는 시장의 큰 방향을 확인하는 데 유용하지만, 실제 판단에는 단지별 조건과 최근 거래 빈도를 함께 보는 것이 좋습니다.</p><div class="tags"><span class="tag">면적대별 비교</span><span class="tag">거래량 확인</span><span class="tag">공식 출처 재확인</span></div></article><div class="card"><h2>면적대별 가격</h2><div class="table"><table><thead><tr><th>면적</th><th>평균 매매가</th></tr></thead><tbody><tr><td>59㎡</td><td>${r.price}</td></tr><tr><td>84㎡</td><td>${r.price}</td></tr><tr><td>114㎡</td><td>${r.price}</td></tr></tbody></table></div></div></div></section>`
  }));
}

await writePage("/insights/", listPage("오늘의 부동산 흐름", "지역별 매매가, 거래량, 생활권 변화 등 부동산 시장 흐름을 데이터 중심으로 해설합니다.", "/insights/", insights, "부동산 흐름"));
await writePage("/guides/", listPage("부동산 가격 데이터 가이드", "실거래가, 호가, 거래량, 전용면적 등 부동산 가격 데이터를 이해하는 기초 가이드입니다.", "/guides/", guides, "부동산 가이드"));

for (const a of insights) await writePage(`/insights/${a.slug}/`, articlePage(a, "insights"));
for (const a of guides) await writePage(`/guides/${a.slug}/`, articlePage(a, "guides"));

const staticPages = [
  ["about", "사이트 소개", "지역 부동산 가격지도는 공공 데이터와 해설 콘텐츠를 바탕으로 지역별 부동산 매매가 흐름을 정리합니다.", "지역 부동산 가격지도는 전국 주요 지역의 아파트 매매 가격 흐름을 데이터와 쉬운 해설로 정리하는 정보 사이트입니다."],
  ["contact", "문의", "지역 부동산 가격지도 문의 안내 페이지입니다.", "콘텐츠 오류, 데이터 정정 요청, 제휴 문의는 contact@example.com 으로 보내주세요. 실제 운영 전에는 사이트 소유자의 실제 이메일로 교체해야 합니다."],
  ["privacy", "개인정보처리방침", "지역 부동산 가격지도 개인정보처리방침입니다.", "본 사이트는 문의 응대 등 필요한 범위에서만 개인정보를 처리합니다. Google AdSense, Analytics 등 외부 서비스를 사용할 경우 쿠키 및 광고 식별자 관련 내용을 추가해야 합니다."],
  ["terms", "이용약관", "지역 부동산 가격지도 이용약관입니다.", "본 사이트의 콘텐츠는 정보 제공을 목적으로 하며, 무단 복제와 재배포는 제한될 수 있습니다."],
  ["disclaimer", "면책고지", "부동산 가격 정보 이용 시 유의사항과 면책고지입니다.", "본 사이트의 부동산 가격 정보는 공공 데이터와 자체 가공 기준을 바탕으로 제공되며, 실제 거래 신고 정정, 해제, 집계 기준에 따라 달라질 수 있습니다. 투자 및 매매 판단의 최종 책임은 이용자에게 있습니다."],
  ["data-source", "데이터 출처", "지역 부동산 가격지도에서 사용하는 부동산 가격 데이터 출처와 가공 기준 안내입니다.", "실제 운영 시에는 국토교통부 실거래가 공개시스템, 공공데이터포털의 국토교통부 실거래가 API, 한국부동산원 및 통계청 공개 자료를 우선 활용합니다."]
];
for (const [slug, title, description, body] of staticPages) {
  await writePage(`/${slug}/`, layout({ title, description, path: `/${slug}/`, content: hero("안내", title, body) }));
}

const urls = ["/", "/regions/", "/insights/", "/guides/", ...regions.map(regionPath), ...insights.map((a) => `/insights/${a.slug}/`), ...guides.map((a) => `/guides/${a.slug}/`), ...staticPages.map(([slug]) => `/${slug}/`)];
await writeFile(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${baseUrl}${u}</loc></url>`).join("")}</urlset>`, "utf8");

console.log(`Built ${urls.length} pages into ${dist}`);

function hero(eyebrow, title, lead) {
  return `<section class="hero"><div class="container"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p></div></section>`;
}

function section(title, cards) {
  return `<section class="section"><div class="container"><div class="section-head"><h2>${esc(title)}</h2></div><div class="grid">${cards}</div></div></section>`;
}

function listPage(title, description, path, items, eyebrow) {
  return layout({ title, description, path, content: hero(eyebrow, title, description) + section("전체 글", items.map((a) => card(`/${path.split("/")[1]}/${a.slug}/`, a.title, a.description)).join("")) });
}

function articlePage(article, category) {
  return layout({
    title: article.title,
    description: article.description,
    path: `/${category}/${article.slug}/`,
    jsonLd: `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.description, datePublished: "2026-05-25", author: { "@type": "Organization", name: siteName } })}</script>`,
    content: hero("2026-05-25 · 데이터 해설", article.title, article.description) + `<section class="section"><article class="container">${article.body.map((p) => `<p>${esc(p)}</p>`).join("")}</article></section>`
  });
}

async function copyPublic(from, to) {
  if (!existsSync(from)) return;
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from)) {
    const source = join(from, entry);
    const target = join(to, entry);
    const info = await stat(source);
    if (info.isDirectory()) {
      await copyPublic(source, target);
    } else {
      await copyFile(source, target);
    }
  }
}
