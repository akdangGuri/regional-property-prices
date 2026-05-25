# Cloudflare Pages 배포 가이드

## 권장 방식 1: 대시보드 직접 업로드

현재 로컬 환경에 `wrangler`와 `npm`이 없으므로 가장 빠른 방식은 Cloudflare Pages의 직접 업로드입니다.

1. Cloudflare Dashboard 접속
2. Workers & Pages
3. Create application
4. Pages
5. Upload assets
6. 프로젝트 이름 입력
7. `dist` 폴더 또는 `cloudflare-pages-dist.zip` 업로드

업로드 대상:

```text
C:\Users\USER\Documents\20250525\dist
```

또는 압축 파일:

```text
C:\Users\USER\Documents\20250525\cloudflare-pages-dist.zip
```

## 권장 방식 2: GitHub 저장소 연결

GitHub에 이 프로젝트를 올린 뒤 Cloudflare Pages에서 저장소를 연결합니다.

Cloudflare Pages 설정:

```text
Framework preset: None
Build command: node scripts/build-static.mjs
Build output directory: dist
Root directory: /
```

환경변수:

```text
REAL_ESTATE_API_KEY = 공공데이터포털 Decoding 인증키
REAL_ESTATE_DEAL_MONTH = 202405
```

API 키를 Cloudflare 환경변수에 넣으면 저장소에 키가 노출되지 않습니다.

## 자동 배포 방식: GitHub Actions

이 저장소에는 `.github/workflows/cloudflare-pages.yml` 자동 배포 워크플로가 포함되어 있습니다.

동작 방식:

```text
main 브랜치에 push
→ 실거래가 API 데이터 수집
→ 정적 사이트 빌드
→ Cloudflare Pages 배포
```

GitHub 저장소의 Settings → Secrets and variables → Actions에서 다음 값을 추가합니다.

Secrets:

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
REAL_ESTATE_API_KEY
```

Variables:

```text
REAL_ESTATE_DEAL_MONTH = 202405
```

Cloudflare API Token 권한:

```text
Account - Cloudflare Pages - Edit
Account - Account Settings - Read
```

`REAL_ESTATE_API_KEY`는 공공데이터포털의 Decoding 인증키를 넣습니다.

## 방식 3: Wrangler CLI 배포

로컬에 Wrangler가 설치된 환경에서는 다음 명령으로 배포할 수 있습니다.

```powershell
npx wrangler pages deploy dist --project-name regional-property-prices
```

이미 `wrangler.toml`에 Pages 출력 폴더가 설정되어 있습니다.

## 배포 후 교체해야 할 값

현재 기본 Pages 주소는 `https://regional-property-prices.pages.dev`입니다. 실제 도메인을 연결한 뒤에는 이 값을 실제 도메인으로 바꿔야 합니다.

대상 파일:

- `scripts/build-static.mjs`
- `astro.config.mjs`
- `public/robots.txt`
- `src/utils/seo.ts`

교체 후 다시 빌드하고 재배포합니다.
