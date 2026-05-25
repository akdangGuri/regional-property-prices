export type Region = {
  province: string;
  slug: string;
  name: string;
  headline: string;
  averagePrice: string;
  transactions: number;
  changeRate: string;
  updatedAt: string;
  summary: string;
  highlights: string[];
  priceBySize: { label: string; price: string }[];
  recentDeals: { complex: string; area: string; price: string; month: string }[];
};

export const regions: Region[] = [
  {
    province: "seoul",
    slug: "gangnam",
    name: "서울 강남구",
    headline: "재건축 기대와 대형 단지 거래가 함께 움직이는 핵심 시장",
    averagePrice: "24.8억",
    transactions: 186,
    changeRate: "+1.9%",
    updatedAt: "2026-05-25",
    summary:
      "강남구는 전용 84㎡ 기준 고가 거래가 꾸준히 확인되는 지역입니다. 단지별 가격 차이가 크기 때문에 평균 가격만 보기보다 거래 단지, 준공 연식, 학군, 지하철 접근성을 함께 확인해야 합니다.",
    highlights: ["전용 84㎡ 거래 비중 높음", "재건축 단지와 신축 단지 가격 차이 확대", "거래량은 제한적이나 고가 거래 유지"],
    priceBySize: [
      { label: "59㎡", price: "18.6억" },
      { label: "84㎡", price: "26.2억" },
      { label: "114㎡", price: "35.4억" }
    ],
    recentDeals: [
      { complex: "도곡렉슬", area: "84㎡", price: "28.1억", month: "2026.05" },
      { complex: "래미안대치팰리스", area: "84㎡", price: "32.7억", month: "2026.05" },
      { complex: "은마아파트", area: "76㎡", price: "25.3억", month: "2026.04" }
    ]
  },
  {
    province: "seoul",
    slug: "mapo",
    name: "서울 마포구",
    headline: "도심 접근성과 한강 생활권 수요가 동시에 반영되는 지역",
    averagePrice: "14.2억",
    transactions: 142,
    changeRate: "+0.8%",
    updatedAt: "2026-05-25",
    summary:
      "마포구는 공덕, 아현, 상암 등 생활권별 성격이 뚜렷합니다. 업무지구 접근성이 강한 단지는 가격 방어력이 높고, 구축 단지는 리모델링 기대에 따라 거래 편차가 나타납니다.",
    highlights: ["공덕역 인근 단지 관심 지속", "한강 접근성 단지 선호", "상암 업무지구 배후 수요 유지"],
    priceBySize: [
      { label: "59㎡", price: "10.9억" },
      { label: "84㎡", price: "15.1억" },
      { label: "114㎡", price: "20.3억" }
    ],
    recentDeals: [
      { complex: "마포래미안푸르지오", area: "84㎡", price: "17.8억", month: "2026.05" },
      { complex: "공덕자이", area: "84㎡", price: "16.9억", month: "2026.04" },
      { complex: "상암월드컵파크", area: "84㎡", price: "11.7억", month: "2026.04" }
    ]
  },
  {
    province: "seoul",
    slug: "seongdong",
    name: "서울 성동구",
    headline: "한강변과 업무지구 접근성이 가격 프리미엄을 만드는 시장",
    averagePrice: "16.5억",
    transactions: 128,
    changeRate: "+1.2%",
    updatedAt: "2026-05-25",
    summary:
      "성동구는 성수, 옥수, 금호 생활권의 가격 흐름이 다르게 나타납니다. 한강 조망, 신축 여부, 지하철 접근성에 따라 같은 면적에서도 거래가격 차이가 크게 벌어집니다.",
    highlights: ["성수동 신축 선호 강세", "옥수동 한강변 단지 가격 방어", "중소형 면적 거래 꾸준"],
    priceBySize: [
      { label: "59㎡", price: "12.8억" },
      { label: "84㎡", price: "17.2억" },
      { label: "114㎡", price: "23.6억" }
    ],
    recentDeals: [
      { complex: "트리마제", area: "84㎡", price: "31.5억", month: "2026.05" },
      { complex: "옥수파크힐스", area: "84㎡", price: "18.4억", month: "2026.04" },
      { complex: "서울숲리버뷰자이", area: "84㎡", price: "20.1억", month: "2026.04" }
    ]
  },
  {
    province: "gyeonggi",
    slug: "bundang",
    name: "경기 성남시 분당구",
    headline: "1기 신도시 정비 기대와 판교 접근성이 만나는 시장",
    averagePrice: "13.7억",
    transactions: 205,
    changeRate: "+1.4%",
    updatedAt: "2026-05-25",
    summary:
      "분당구는 정자동, 수내동, 서현동 등 역세권 단지의 가격 흐름이 안정적입니다. 1기 신도시 정비 기대감과 판교 업무지구 접근성이 주요 가격 변수로 작용합니다.",
    highlights: ["역세권 대단지 거래 활발", "정비 기대감 반영", "판교 출퇴근 수요 유지"],
    priceBySize: [
      { label: "59㎡", price: "9.6억" },
      { label: "84㎡", price: "14.2억" },
      { label: "114㎡", price: "18.9억" }
    ],
    recentDeals: [
      { complex: "파크뷰", area: "84㎡", price: "18.2억", month: "2026.05" },
      { complex: "양지마을", area: "84㎡", price: "13.6억", month: "2026.04" },
      { complex: "시범단지", area: "84㎡", price: "15.1억", month: "2026.04" }
    ]
  },
  {
    province: "busan",
    slug: "haeundae",
    name: "부산 해운대구",
    headline: "해변 생활권과 신축 브랜드 단지가 가격을 견인하는 지역",
    averagePrice: "9.8억",
    transactions: 174,
    changeRate: "+0.6%",
    updatedAt: "2026-05-25",
    summary:
      "해운대구는 마린시티, 센텀, 좌동 생활권의 가격대가 뚜렷하게 나뉩니다. 바다 조망과 신축 브랜드 단지는 부산 내에서도 높은 가격대를 유지합니다.",
    highlights: ["마린시티 고가 거래 유지", "센텀 생활권 선호", "좌동 중소형 거래 꾸준"],
    priceBySize: [
      { label: "59㎡", price: "6.4억" },
      { label: "84㎡", price: "9.9억" },
      { label: "114㎡", price: "14.7억" }
    ],
    recentDeals: [
      { complex: "해운대아이파크", area: "84㎡", price: "13.5억", month: "2026.05" },
      { complex: "더샵센텀파크", area: "84㎡", price: "10.8억", month: "2026.04" },
      { complex: "대림1차", area: "84㎡", price: "6.2억", month: "2026.04" }
    ]
  },
  {
    province: "daegu",
    slug: "suseong",
    name: "대구 수성구",
    headline: "학군과 생활 인프라가 장기 수요를 만드는 대구 핵심 지역",
    averagePrice: "7.3억",
    transactions: 119,
    changeRate: "-0.3%",
    updatedAt: "2026-05-25",
    summary:
      "수성구는 대구에서 학군과 주거 선호도가 높은 지역입니다. 최근 거래는 선별적으로 이뤄지고 있으며, 신축과 구축의 가격 격차를 확인하는 것이 중요합니다.",
    highlights: ["범어동 학군 수요 지속", "신축 단지 가격 방어", "거래량 회복은 제한적"],
    priceBySize: [
      { label: "59㎡", price: "5.1억" },
      { label: "84㎡", price: "7.6억" },
      { label: "114㎡", price: "10.9억" }
    ],
    recentDeals: [
      { complex: "범어W", area: "84㎡", price: "11.4억", month: "2026.05" },
      { complex: "수성SK리더스뷰", area: "84㎡", price: "8.7억", month: "2026.04" },
      { complex: "만촌삼정그린코아", area: "84㎡", price: "6.4억", month: "2026.04" }
    ]
  }
];

export const getRegionPath = (region: Region) => `/regions/${region.province}/${region.slug}/`;
