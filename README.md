# lesson-log

수학학원 수업 진도 및 업무일지 관리 웹앱

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- ESLint

> 현재 선생님용 화면이 있고, 데이터는 브라우저의 `localStorage`에 저장합니다.

## Docs

- [제품 기획안](docs/product-plan.md) — 무엇을 왜 만드는지, 첫 버전 범위, 서버와 나누는 일
- [코드 기준](docs/code-guide.md) — 폴더, 데이터, 주석, PR 규칙
- [기존 디자인 명세](docs/design-spec.md) — 기획안과 겹치면 기획안이 우선
- [디자인 시안 모음](docs/design-drafts/README.md) — 해 본 시안과 지금까지 고른 것

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — 개발 서버 실행
- `npm run build` — 타입 체크 후 프로덕션 빌드
- `npm run lint` — ESLint 검사
- `npm run preview` — 빌드 결과 미리보기
