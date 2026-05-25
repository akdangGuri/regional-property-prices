export const siteName = "지역 부동산 가격지도";
export const siteDescription = "전국 주요 지역의 아파트 매매 실거래 흐름과 부동산 가격 해설을 제공하는 데이터 기반 정보 사이트입니다.";
export const baseUrl = "https://regional-property-prices.pages.dev";

export const absoluteUrl = (path = "/") => new URL(path, baseUrl).toString();
