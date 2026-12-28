# lesson-log

수학학원 수업 진도 및 업무일지 관리 웹앱

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- ESLint

> 선생님 앱(`/`)과 학생 앱(`/student`)이 있고, 서버가 없어도 가짜 서버(mock)로 동작합니다. 데이터는 브라우저의 `localStorage`에 저장합니다.

## Docs

- [제품 기획안](docs/product-plan.md) — 무엇을 왜 만드는지, 첫 버전 범위, 서버와 나누는 일
- [서버 API](docs/server-api.md) — 서버가 맞춰야 할 요청과 응답 예시
- [학생 앱 API](docs/student-api.md) — 학생 앱이 부르는 요청과 응답 예시
- [코드 기준](docs/code-guide.md) — 폴더, 데이터, 주석, PR 규칙
- [기존 디자인 명세](docs/design-spec.md) — 기획안과 겹치면 기획안이 우선
- [학생 앱 기획](docs/student-app.md) — 숙제 확인, 코인, 옷과 배경 꾸미기
- [디자인 시안 모음](docs/design-drafts/README.md) — 해 본 시안과 지금까지 고른 것

## Getting Started

```bash
npm install
npm run dev
```

Node 24 이상이 필요해요. VS Code에서 추천 확장을 설치하면 저장할 때 모양이 저절로 맞춰져요.

## 학생 앱 열어 보기

1. 선생님 앱의 `반` 탭에서 반과 학생을 차례로 누르고, `정보`에서 `연결 코드 재발급`을 눌러요.
2. **같은 브라우저**에서 `/student`를 열고 그 코드를 넣어요. 가짜 서버는 데이터를 브라우저에 저장해서, 다른 폰에서는 코드가 맞지 않아요.

## 서버 연결

화면은 `src/api`를 거쳐 데이터를 주고받아요. 서버가 준비되면 `.env.local`에 주소를 적어요. 비워 두면 가짜 서버가 답해요. 가짜 서버는 관리자로 로그인된 채 시작해요. 로그아웃했다면 아이디 `jiwoo`(관리자)나 `seoyeon`(맡은 반만)에 아무 비밀번호나 넣어요.

```bash
VITE_API_URL=http://localhost:8080
```

요청과 응답 예시, 연결하는 방법은 [서버 API](docs/server-api.md)에 있어요. 모든 화면이 `src/api`를 거쳐서, 주소를 넣으면 한꺼번에 서버와 연결돼요.

## Scripts

- `npm run dev` — 개발 서버 실행
- `npm run fix` — 자동으로 고칠 수 있는 것 고치기
- `npm run check` — 올리기 전 검사 전부 (모양, 린트, 안 쓰는 코드, 테스트, 빌드)
- `npm run test` — 테스트만 실행
- `npm run test:screen` — 실제 브라우저로 입력 화면을 눌러 보는 테스트
- `npm run build` — 타입 체크 후 프로덕션 빌드
- `npm run preview` — 빌드 결과 미리보기
