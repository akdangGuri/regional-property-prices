import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const ENDPOINT = "https://apis.data.go.kr/1613000/RTMSDataSvcAptTrade/getRTMSDataSvcAptTrade";
const FALLBACK_ENDPOINT = "https://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev";

const regions = [
  { province: "seoul", slug: "gangnam", name: "서울 강남구", lawdCd: "11680" },
  { province: "seoul", slug: "mapo", name: "서울 마포구", lawdCd: "11440" },
  { province: "seoul", slug: "seongdong", name: "서울 성동구", lawdCd: "11200" },
  { province: "gyeonggi", slug: "bundang", name: "경기 성남시 분당구", lawdCd: "41135" },
  { province: "busan", slug: "haeundae", name: "부산 해운대구", lawdCd: "26350" },
  { province: "daegu", slug: "suseong", name: "대구 수성구", lawdCd: "27260" }
];

await loadEnvFile(".env.local");

const apiKey = process.env.REAL_ESTATE_API_KEY;
const dealMonth = process.argv.find((arg) => arg.startsWith("--month="))?.split("=")[1] || process.env.REAL_ESTATE_DEAL_MONTH || previousMonth();

if (!apiKey) {
  console.error("REAL_ESTATE_API_KEY가 필요합니다. .env.local 파일에 Decoding 인증키를 넣어주세요.");
  process.exit(1);
}

if (!/^\d{6}$/.test(dealMonth)) {
  console.error("조회월은 YYYYMM 형식이어야 합니다. 예: --month=202405");
  process.exit(1);
}

const results = [];

for (const region of regions) {
  const trades = await fetchRegion(region, dealMonth);
  const summary = summarize(region, dealMonth, trades);
  results.push(summary);
  console.log(`${region.name}: ${trades.length}건`);
}

await mkdir("src/data/generated", { recursive: true });
await writeFile(join("src/data/generated", "apt-trades.json"), JSON.stringify({
  source: "국토교통부 아파트 매매 실거래가 자료",
  dealMonth,
  fetchedAt: new Date().toISOString(),
  regions: results
}, null, 2), "utf8");

console.log("src/data/generated/apt-trades.json 생성 완료");

async function fetchRegion(region, month) {
  const common = {
    serviceKey: apiKey,
    LAWD_CD: region.lawdCd,
    DEAL_YMD: month,
    pageNo: "1",
    numOfRows: "1000"
  };

  let xml = await requestXml(ENDPOINT, common);
  let items = parseItems(xml);

  if (items.length === 0 && /SERVICE_KEY|NO_OPENAPI_SERVICE|ERROR|errMsg/i.test(xml)) {
    xml = await requestXml(FALLBACK_ENDPOINT, common);
    items = parseItems(xml);
  }

  return items.map((item) => ({
    apartment: pick(item, ["aptNm", "아파트"]),
    dong: pick(item, ["umdNm", "법정동"]),
    dealAmount: toNumber(pick(item, ["dealAmount", "거래금액"])),
    exclusiveArea: toNumber(pick(item, ["excluUseAr", "전용면적"])),
    floor: pick(item, ["floor", "층"]),
    builtYear: pick(item, ["buildYear", "건축년도"]),
    dealYear: pick(item, ["dealYear", "년"]),
    dealMonth: pick(item, ["dealMonth", "월"]),
    dealDay: pick(item, ["dealDay", "일"])
  })).filter((item) => item.dealAmount > 0);
}

async function requestXml(endpoint, params) {
  const url = new URL(endpoint);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`API 요청 실패: ${response.status}`);
  }
  return text;
}

function parseItems(xml) {
  const matches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  return matches.map((match) => {
    const fields = {};
    for (const field of match[1].matchAll(/<([^/?][^>]*)>([\s\S]*?)<\/\1>/g)) {
      fields[field[1].trim()] = decodeXml(field[2].trim());
    }
    return fields;
  });
}

function summarize(region, month, trades) {
  const sorted = [...trades].sort((a, b) => b.dealAmount - a.dealAmount);
  const amounts = trades.map((item) => item.dealAmount).filter(Boolean);
  const average = amounts.length ? Math.round(amounts.reduce((sum, value) => sum + value, 0) / amounts.length) : 0;
  const area84 = trades.filter((item) => item.exclusiveArea >= 80 && item.exclusiveArea < 90);

  return {
    ...region,
    dealMonth: month,
    averageDealAmountManwon: average,
    averageDealAmountText: average ? `${formatEok(average)}억` : "데이터 없음",
    transactionCount: trades.length,
    area84AverageText: area84.length ? `${formatEok(Math.round(area84.reduce((sum, item) => sum + item.dealAmount, 0) / area84.length))}억` : "데이터 없음",
    recentDeals: sorted.slice(0, 12),
    sourceNote: "국토교통부 아파트 매매 실거래가 자료 API 기준"
  };
}

function pick(item, names) {
  for (const name of names) {
    if (item[name] != null && item[name] !== "") return item[name];
  }
  return "";
}

function toNumber(value) {
  return Number(String(value || "").replaceAll(",", "").trim()) || 0;
}

function formatEok(manwon) {
  return (manwon / 10000).toFixed(1).replace(/\.0$/, "");
}

function decodeXml(value) {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function previousMonth() {
  const date = new Date();
  date.setMonth(date.getMonth() - 1);
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}`;
}

async function loadEnvFile(file) {
  if (!existsSync(file)) return;
  const text = await readFile(file, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...rest] = trimmed.split("=");
    process.env[key.trim()] ??= rest.join("=").trim();
  }
}
