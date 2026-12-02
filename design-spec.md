# 업무일지 앱 리디자인 명세 (design-spec.md)

이 문서는 **수업 페이지(`/`)와 일지 페이지(`/journal`)의 스타일 변경**을 위한 구현 명세다.

## 0. 작업 원칙 (Claude Code에게)

- **기존 로직, API 호출, 라우팅, 상태 관리는 건드리지 않는다.** 이번 작업은 마크업 구조 정리와 스타일 변경이 중심이다.
- 프로젝트가 이미 쓰는 스타일 방식(CSS Modules, Tailwind, styled-components 등)을 그대로 따른다. 아래 CSS는 값의 기준이며, 방식에 맞게 옮긴다.
- 색과 크기는 하드코딩하지 말고 **아래 토큰(CSS 변수 또는 테마 값)으로 한 곳에서 관리**한다.
- 작업 순서: ① 토큰과 폰트 → ② 공통 컴포넌트(헤더, 카드, 하단 탭) → ③ 수업 페이지 → ④ 일지 페이지 → ⑤ (선택) 신규 기능.
- 단계마다 화면을 확인할 수 있게 작업을 나눠서 진행한다.

---

## 1. 디자인 토큰

```css
:root {
  /* 색 */
  --color-bg: #f6f7f6;          /* 앱 배경 */
  --color-surface: #ffffff;     /* 카드, 하단 탭 */
  --color-tint: #eaf2ef;        /* 민트: 오늘 카드, 선택 탭, 보조 버튼 */
  --color-tint-strong: #d3e6df; /* 민트 아바타 */
  --color-accent: #2f7d68;      /* 주요 버튼, 선택된 날짜 */
  --color-accent-text: #24624f; /* 작은 초록 글씨 (민트 위에서도 대비 4.5:1 이상) */
  --color-text: #1c2120;        /* 본문 */
  --color-text-sub: #3d4442;    /* 보조 본문 */
  --color-text-muted: #5f6664;  /* 회색 라벨 (배경 위 대비 4.5:1 이상) */
  --color-text-faint: #9aa19f;  /* 구분자, 화살표 아이콘 */
  --color-border: #e6e9e7;      /* 카드 테두리, 탭 상단선 */
  --color-divider: #eef0ef;     /* 목록 구분선 */
  --color-chip: #f0f2f1;        /* 회색 칩 배경 */
  --color-warn-bg: #fbeedd;     /* '작성 전' 칩 배경 */
  --color-warn-text: #8a4b0f;   /* '작성 전' 칩 글씨 */

  /* 모서리 */
  --radius-card: 20px;
  --radius-inner: 12px;
  --radius-button: 14px;
  --radius-pill: 999px;

  /* 여백 */
  --page-x: 20px;   /* 본문 좌우 여백 */
  --header-x: 24px; /* 헤더 좌우 여백 */
  --gap-card: 12px; /* 카드 사이 간격 */

  /* 그림자: 주요 + 버튼에만 사용. 카드에는 그림자 없음 */
  --shadow-fab: 0 4px 12px rgba(47, 125, 104, 0.25);
}
```

> 금지: `#2f7d68`을 민트(`#eaf2ef`) 배경 위 작은 글씨(14px 이하)에 쓰지 않는다. 대비가 약 4.3:1로 부족하다. 작은 초록 글씨는 항상 `--color-accent-text`를 쓴다.

---

## 2. 폰트

**Pretendard Variable**을 쓴다.

```bash
npm i pretendard
```

```js
// main.jsx (또는 진입 파일)
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
```

```css
body {
  font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, sans-serif;
  letter-spacing: -0.02em;
  color: var(--color-text);
  background: var(--color-bg);
  -webkit-font-smoothing: antialiased;
}
```

### 글자 크기 단계

| 용도 | 크기 | 굵기 | 비고 |
|---|---|---|---|
| 페이지 제목 (h1) | 28px | 700 | letter-spacing -0.03em |
| 카드 제목 (중1 등) | 22px | 700 | |
| 일지 카드 제목 | 19px | 700 | |
| 섹션 제목 (h2) | 17px | 700 | |
| 목록 항목 제목 | 15px | 600 | |
| 본문 / 일정 | 14px | 400~500 | |
| 보조 라벨, 개수 | 13px | 400~600 | |
| 칩, 탭 라벨 | 12px | 600 | |

**영어 대문자 라벨(`MY CLASSES`, `CLASS 01`, `STUDENT`, `1 STUDENT` 등)은 모두 제거하거나 한글로 바꾼다.**

---

## 3. 공통 컴포넌트

### 3-1. 페이지 헤더

```
[작은 라벨: 날짜 또는 연월]          
[제목 h1]                     [+ 버튼]
[부제: 요약 정보 한 줄]  ← 수업 페이지만
```

```css
.page-header {
  padding: 32px var(--header-x) 24px;
  background: linear-gradient(180deg, var(--color-tint) 0%, var(--color-bg) 100%);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.page-header__eyebrow { font-size: 13px; font-weight: 600; color: var(--color-accent-text); margin: 0; }
.page-header__row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.page-header__title { font-size: 28px; font-weight: 700; letter-spacing: -0.03em; margin: 0; }
.page-header__sub { font-size: 14px; color: var(--color-text-muted); margin: 0; }
```

- 배경 이미지(나뭇잎 등)는 쓰지 않는다. 그라데이션만 쓴다.
- 제목 앞의 아이콘(문서 아이콘 등)은 제거한다.

### 3-2. 주요 + 버튼 (헤더 안)

```css
.fab {
  width: 44px; height: 44px;
  border: none; border-radius: 22px;
  background: var(--color-accent); color: #fff;
  display: flex; align-items: center; justify-content: center;
  box-shadow: var(--shadow-fab);
  cursor: pointer;
}
```

- 반드시 `<button>`이고, 아이콘만 있으므로 `aria-label`을 붙인다 (`"수업 그룹 추가"`, `"일지 작성"`).
- **화면 오른쪽 아래에 떠 있는 + 버튼과 "일지 추가" 글씨는 제거**하고 이 헤더 버튼으로 대체한다.
- "+ 그룹 추가" 텍스트 버튼도 제거한다 (버튼은 한 곳에만).

### 3-3. 카드

두 가지 변형만 쓴다. **왼쪽 색 바(border-left)와 카드 그림자는 쓰지 않는다.**

```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 18px 18px 16px;
  display: flex; flex-direction: column; gap: 12px;
}
.card--highlight {           /* 오늘 수업이 있는 그룹 카드 */
  background: var(--color-tint);
  border-color: transparent;
}
```

### 3-4. 칩 (작은 상태 라벨)

```css
.chip { font-size: 12px; font-weight: 600; border-radius: var(--radius-pill); padding: 4px 10px; white-space: nowrap; }
.chip--accent { background: var(--color-accent); color: #fff; }        /* 오늘 15:29 */
.chip--neutral { background: var(--color-chip); color: var(--color-text-muted); } /* 내일 17:00, 예정 */
.chip--warn { background: var(--color-warn-bg); color: var(--color-warn-text); }  /* 작성 전 */
```

### 3-5. 섹션 제목 줄

```css
.section-head { display: flex; align-items: baseline; justify-content: space-between; padding: 0 4px; }
.section-head h2 { font-size: 17px; font-weight: 700; margin: 0; }
.section-head span { font-size: 13px; color: var(--color-text-muted); }
```

### 3-6. 하단 탭

떠 있는 캡슐 모양을 **화면 아래에 붙은 흰 탭**으로 바꾼다. 선택 표시는 아이콘 주변 작은 알약 모양에만 준다.

```css
.tabbar {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  padding: 8px 24px calc(20px + env(safe-area-inset-bottom));
}
.tab { display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 44px;
       text-decoration: none; color: var(--color-text-muted); font-size: 12px; font-weight: 500; }
.tab__icon { width: 56px; height: 30px; border-radius: 15px; display: flex; align-items: center; justify-content: center; }
.tab[aria-current="page"] { color: var(--color-accent-text); font-weight: 600; }
.tab[aria-current="page"] .tab__icon { background: var(--color-tint); }
```

- 아이콘 20px, 선 굵기 2. 라벨: "수업", "일지".
- 현재 페이지 탭에 `aria-current="page"`.

### 3-7. 기타 공통 규칙

- 터치 영역은 최소 44×44px (화살표 버튼, 탭, 카드 안 버튼).
- 아이콘은 선(stroke) 아이콘, 장식용이면 `aria-hidden="true"`.
- 본문 좌우 여백은 `--page-x`(20px). 화면 가장자리에 붙는 요소가 없게 한다.

---

## 4. 수업 페이지 (`/`)

### 구조

```
헤더
  라벨: "11월 30일 월요일"   ← 오늘 날짜, 동적
  제목: "수업 관리"              [+ 수업 그룹 추가]
  부제: "오늘 수업 N개 · 전체 학생 M명"  ← 동적 계산
본문 (padding 4px 20px 20px, gap 12px)
  섹션 제목: "수업 그룹"   "N개"
  그룹 카드 × N
하단 탭
```

- 기존의 `YOUR TEACHING SPACE`, `나의 수업 그룹을 관리하세요.`, `My Classes`, `01 GROUP`, `총 1개의 그룹` 은 모두 제거한다.

### 그룹 카드

```
[칩: 다음 수업 시점]                      [>]
중1                                  ← 22px 700
📅 월 · 수 · 금  |  15:29 – 16:29     ← 14px, 아이콘 15px
┌──────────────────────────────────┐
│ (구) 구나현                    1명 │ ← 학생 줄
└──────────────────────────────────┘
```

- **오늘 수업이 있는 그룹**: `.card--highlight` + `.chip--accent` ("오늘 15:29").
- **그 외 그룹**: `.card` + `.chip--neutral` ("내일 17:00", "토요일 10:00" 등 다음 수업 시점).
- 칩 문구 계산 (프론트에서 그룹의 요일·시작 시간으로 계산):
  - 오늘 요일에 포함 → `오늘 HH:MM`
  - 내일 요일에 포함 → `내일 HH:MM`
  - 그 외 → 가장 가까운 요일 `X요일 HH:MM`
- 요일과 시간 사이 구분자 `|`는 `--color-text-faint`.
- 오른쪽 `>` 버튼: 44px 터치 영역, `aria-label="중1 상세 보기"`. 기존 상세 이동 동작을 그대로 연결.
- 학생 줄:
  ```css
  .student-row { display: flex; align-items: center; justify-content: space-between;
                 border-radius: var(--radius-inner); padding: 10px 12px; }
  .card .student-row { background: var(--color-bg); }
  .card--highlight .student-row { background: rgba(255,255,255,0.7); }
  ```
  - 왼쪽: 이름 첫 글자 아바타(26px 원, 12px 700) + 학생 이름들(쉼표로 연결, 14px 500)
  - 학생이 여러 명이면 아바타를 -8px씩 겹쳐서 최대 3개까지
  - 오른쪽: `N명` (13px 600, 강조 카드는 `--color-accent-text`, 일반 카드는 `--color-text-muted`)
  - 기존 `STUDENT` 라벨, 구분선, `1 STUDENT` 알약은 제거

---

## 5. 일지 페이지 (`/journal`)

### 구조

```
헤더
  라벨: "2026년 11월"   ← 현재 보고 있는 주의 연월
  제목: "업무일지"               [+ 일지 작성]
본문 (padding 0 20px 20px, gap 14px)
  주간 달력 카드
  섹션 제목: "11월 30일 월요일"   "수업 1개"
  선택한 날의 일지 카드(들)
  (선택) 섹션 제목: "지난 기록"   [전체 보기]
  (선택) 지난 기록 목록
하단 탭
```

- 기존 `최근 수업 기록` 부제, 제목 앞 문서 아이콘, `주간 전체 보기` 버튼, 오른쪽 아래 떠 있는 `+`와 `일지 추가`는 제거한다.

### 주간 달력 카드

기존 주간 달력 로직(주 계산, 이전/다음 주, 오늘 표시)은 **그대로 쓰고 감싸는 모양만 바꾼다.**

```css
.week-card { background: var(--color-surface); border: 1px solid var(--color-border);
             border-radius: var(--radius-card); padding: 8px 10px 14px;
             display: flex; flex-direction: column; gap: 6px; }
.week-card__head { display: flex; align-items: center; justify-content: space-between; }
.week-card__range { font-size: 15px; font-weight: 600; }           /* "11월 30일 – 12월 6일" */
.week-card__nav { width: 44px; height: 44px; border: none; background: transparent; color: var(--color-text-muted); }
.week-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); text-align: center; }
.day { display: flex; flex-direction: column; align-items: center; gap: 6px; border: none; background: transparent; }
.day__dow { font-size: 12px; color: var(--color-text-muted); }
.day__num { width: 40px; height: 40px; border-radius: 20px; display: flex; align-items: center; justify-content: center;
            font-size: 16px; font-weight: 500; }
.day--today .day__num { color: var(--color-accent-text); font-weight: 700; }
.day--selected .day__num { background: var(--color-accent); color: #fff; font-weight: 700; }
.day--selected .day__dow { color: var(--color-accent-text); }
.day__dot { width: 5px; height: 5px; border-radius: 3px; background: transparent; }
```

- 이전/다음 주 버튼은 `aria-label="이전 주"`, `"다음 주"`.
- 날짜는 `<button>`이고 `aria-label="11월 30일 월요일"` 형태.
- 날짜 선택 시 아래 섹션 제목과 카드 목록이 그 날짜로 바뀐다 (기존에 선택 기능이 없다면 상태 하나 추가).
- **점 표시 (선택 기능)**: 그날 수업이 있는 그룹이 있으면 점을 보여준다.
  - 일지 작성 완료 또는 오늘: `--color-accent`
  - 수업만 예정: `#b8d2c8`
  - 수업 없음: 투명

### 선택한 날의 일지 카드

```
중1 · 15:29 – 16:29          [칩: 상태]   ← 13px 600 accent-text
중1 수업일지                              ← 19px 700
구나현                                    ← 14px muted
[ ✎ 일지 쓰기 ]                           ← 작성 전일 때만, 48px 높이 민트 버튼
```

- `.card` 사용 (흰 배경). 기존의 민트 배경 + 왼쪽 초록 바 카드는 이것으로 교체.
- 카드 제목을 날짜("11/30 (월)")에서 **일지 제목("중1 수업일지")** 으로 바꾸고, 날짜는 위 섹션 제목으로 올린다.
- 작성된 일지는 카드 전체를 눌러 기존 상세 페이지로 이동 (오른쪽 `>` 표시).
- 상태 칩과 버튼 (선택 기능, 6장 참고):
  | 상태 | 칩 | 버튼 |
  |---|---|---|
  | 작성 완료 | 없음 (또는 `.chip--neutral` "작성 완료") | 없음, 카드 클릭으로 상세 이동 |
  | 오늘/과거인데 미작성 | `.chip--warn` "작성 전" | "일지 쓰기" |
  | 미래 | `.chip--neutral` "예정" | 없음 또는 "미리 메모하기" |
- 그날 수업도 일지도 없으면:
  ```css
  .empty { border: 1px dashed #cfd5d2; border-radius: var(--radius-card); padding: 28px 18px;
           text-align: center; font-size: 14px; color: var(--color-text-muted); }
  ```
  문구: "이 날은 수업이 없어요"

### 지난 기록 목록 (선택 기능)

```css
.history { list-style: none; margin: 0; padding: 0 16px; background: var(--color-surface);
           border: 1px solid var(--color-border); border-radius: var(--radius-card); }
.history li { display: flex; align-items: center; gap: 12px; min-height: 64px; border-bottom: 1px solid var(--color-divider); }
.history li:last-child { border-bottom: none; }
.history__date { width: 40px; font-size: 13px; color: var(--color-text-muted); text-align: center; line-height: 1.3; } /* "11.27<br>금" */
.history__title { font-size: 15px; font-weight: 600; }
.history__sub { font-size: 13px; color: var(--color-text-muted); }
```

- 최근 일지 2~3개. 각 줄은 상세 페이지 링크.

---

## 6. 신규 기능 (선택, 스타일 작업 후 진행)

스타일 작업이 끝나고 화면을 확인한 뒤에 진행한다. 각각 독립적으로 붙일 수 있다.

1. **그룹 카드의 다음 수업 칩** — 프론트 계산만 필요 (4장 참고).
2. **달력 점 표시** — 그룹별 요일 정보로 프론트 계산.
3. **일지 작성 상태** — 선택한 날짜에 수업이 있는 그룹 목록과 그 날짜에 작성된 일지 목록을 비교한다.
   - 이미 두 데이터를 모두 불러오고 있으면 프론트에서 합친다.
   - 아니라면 백엔드에 날짜별 `{ groupId, groupName, startTime, endTime, students, journalId | null }` 목록을 주는 API를 추가하는 방안을 먼저 제안하고, 승인 후 구현한다.
4. **지난 기록 목록** — 최근 일지 N개 조회.

---

## 7. 완료 체크리스트

- [ ] Pretendard 적용, 영어 대문자 라벨 제거
- [ ] 두 페이지 헤더가 같은 구조 (라벨 / 제목 + 버튼 / 부제)
- [ ] + 버튼은 헤더에 하나만, 떠 있는 버튼 제거
- [ ] 카드에 왼쪽 색 바·그림자 없음, 오늘 카드만 민트
- [ ] 하단 탭이 화면 아래에 붙어 있고 선택 표시는 아이콘 주변만
- [ ] 작은 초록 글씨는 모두 `--color-accent-text`
- [ ] 버튼·탭·화살표 터치 영역 44px 이상, 아이콘 버튼에 aria-label
- [ ] 기존 기능(그룹 추가, 상세 이동, 일지 작성, 주 이동) 정상 동작