# 지역 부동산 가격지도

애드센스 승인과 검색 유입을 고려한 지역별 부동산 매매가 정보 사이트입니다.

## 현재 구성

- 정적 HTML 빌드 결과: `dist/`
- 지역 상세 페이지 6개
- 인사이트 글 6개
- 부동산 가이드 8개
- 소개, 문의, 개인정보처리방침, 이용약관, 면책고지, 데이터 출처 페이지
- `sitemap.xml`, `robots.txt`

## 로컬 미리보기

현재 환경에서는 번들 Node를 사용합니다.

```powershell
C:\Users\USER\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe scripts\build-static.mjs
C:\Users\USER\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe scripts\serve-static.mjs
```

브라우저에서 열기:

```text
http://127.0.0.1:4321/
```

## 실거래가 API 연결

공공데이터포털의 `국토교통부_아파트 매매 실거래가 자료` 인증키를 `.env.local`에 넣습니다. 인증키는 소스에 직접 넣지 않습니다.

```powershell
Copy-Item .env.example .env.local
```

`.env.local` 예시:

```text
REAL_ESTATE_API_KEY=Decoding_인증키
REAL_ESTATE_DEAL_MONTH=202405
```

실거래가 데이터 수집:

```powershell
C:\Users\USER\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe scripts\fetch-apt-trades.mjs --month=202405
```

수집 결과는 `src/data/generated/apt-trades.json`에 저장됩니다.

## Cloudflare Pages 배포 설정

정적 빌드 방식으로 배포합니다.

```text
Build command: node scripts/build-static.mjs
Build output directory: dist
```

자세한 배포 절차는 `CLOUDFLARE_PAGES.md`를 참고하세요.

## 자동 배포

GitHub Actions 자동 배포 파일이 포함되어 있습니다.

```text
.github/workflows/cloudflare-pages.yml
```

GitHub 저장소에 push하면 Cloudflare Pages로 자동 배포되도록 구성할 수 있습니다. 필요한 값은 GitHub Actions Secrets에 넣습니다.

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
REAL_ESTATE_API_KEY
```

현재 기본 Pages 주소는 `https://regional-property-prices.pages.dev`입니다. 실제 도메인을 연결한 뒤에는 다음 파일의 도메인을 실제 도메인으로 교체해야 합니다.

- `scripts/build-static.mjs`
- `astro.config.mjs`
- `public/robots.txt`
- `src/utils/seo.ts`

## 다음 작업

1. 실제 사이트명과 도메인 확정
2. `contact@example.com`을 실제 이메일로 교체
3. 공공데이터포털 실거래가 API 키 발급
4. 샘플 데이터를 실제 지역 데이터로 교체
5. 애드센스 신청 전 콘텐츠 20개 이상으로 확장
