# 작업 규칙

수학학원 수업일지 웹앱이에요. React 19, TypeScript, Vite, Tailwind v4를 써요. 코드를 쓰기 전에 [코드 기준](docs/code-guide.md)을 읽고 따르세요. 무엇을 만드는지는 [제품 기획안](docs/product-plan.md)에 있어요.

## 반드시

- 작업을 마치면 `npm run check`를 돌리고, 통과하기 전에는 끝났다고 하지 않아요. 모양은 `npm run fix`로 고쳐요.
- 검사에 걸리면 코드를 고쳐요. `eslint.config.js`의 규칙을 끄거나, `eslint.legacy.js`에 파일을 더하거나, 테스트를 지우거나 느슨하게 바꾸지 않아요.
- 새로 만들기 전에 같은 일을 하는 함수와 컴포넌트가 있는지 `src/utils`, `src/components`에서 먼저 찾아요.
- 새 화면은 `src/pages/write`를 본보기로 삼고, 버튼·입력칸·확인 창은 `src/components/common`에 있는 것을 써요.
- 입력 화면을 고쳤으면 `npm run test:screen`도 돌려요.
- 부탁받은 것만 바꿔요. 관련 없는 파일을 함께 고치거나, 나중에 쓸 코드를 미리 넣지 않아요.
- 패키지를 더하기 전에 먼저 물어봐요.

## 어디에 두나요

| 무엇 | 어디 |
|---|---|
| 주소 하나에 해당하는 화면 | `src/pages` |
| 화면 조각 | `src/components/기능이름` |
| 계산, 날짜, 문장 만들기 | `src/utils` (테스트를 함께 써요) |
| 서버 호출과 가짜 서버 | `src/api` |
| 폰에 저장하는 값 | `src/storage` |
| 여러 곳에서 쓰는 타입 | `src/types` |
| 색, 간격, 모서리 | `src/index.css`의 토큰 |

## 주석

거의 쓰지 않아요. 모르면 다음 사람이 잘못 고칠 이유만 한 줄로 남겨요. 코드 설명, 바꾼 이력, 구역 나누기 주석은 쓰지 않아요.
