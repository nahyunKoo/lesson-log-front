# 학원 업무일지(lesson-log) 리디자인 명세 — 최종 3

> 이 문서는 기존 `design-spec.md`를 **대체**합니다. 예전 초록·포스트잇·다이어리 방향의 규칙은 더 이상 쓰지 않아요.
>
> **지금 할 일 = 1단계: 이미 있는 화면의 디자인 교체 (프론트만, 데이터는 지금처럼 localStorage).**
> 숙제 체크리스트·학생용 화면·학생 코드처럼 서버가 필요한 기능은 **9장(나중 단계 참고)** 에만 적어 두었어요. 1단계에서는 만들지 않아요.
> 디자인 원본: Claude Design 캔버스 "학원 업무일지 앱 리디자인"의 **최종 3** 줄 — 수업 / 일지 / 수업(오늘 넘겨본 모습) / 그룹 상세 / 그룹 추가·수정 / 그룹 수정 > 학생 정보 / 일지 쓰기 / 일지 쓰기(미리보기) / 일지 상세 / 학생 (여기까지 1단계) · 숙제 나누기 / 학생 첫 접속 / 학생용 오늘 숙제 (9장, 나중 단계).
> 1단계 화면에도 아직 없는 기능 자리가 있는 보드가 있어요(그룹 상세의 '이번 숙제', 학생 화면의 '이번 숙제'). 그 부분은 **1단계에서 숨기고**, 나머지만 구현해요. 화면별로 "1단계" / "나중" 표시를 해 두었어요.
> 기준 화면 크기: 390 × 844 (모바일 PWA).

---

## 0. 한눈에 보기

- **폰트**: Pretendard 하나만. 본문 자간 `-0.02em`.
- **배경**: 따뜻한 크림 → 분홍 그라데이션 + 천천히 떠다니는 흐릿한 색 덩어리 3개.
- **카드**: 은은한 글라스(반투명 흰색 + 약한 블러 + 1px 흰 하이라이트). 모든 카드 동일.
- **제목**: 페이지 이름 대신 **오늘 날짜**("12월 16일")를 크게.
- **탭**: 수업 / 일지 두 개. 하단에 떠 있는 글라스 알약 탭 + 오른쪽 둥근 `+` 버튼.
- **꽃 모티프**: 반(그룹)마다 색이 있고, 수업·일지 상태를 꽃으로 보여줌.
  새싹(수업 전) → 흔들리는 봉오리(수업 끝, 일지 전) → 활짝 핀 꽃(일지 완료). 놓친 일지는 바랜 봉오리.
- **그래픽은 PNG가 아니라 SVG React 컴포넌트**로 구현(반 색·상태·애니메이션·여러 색 섞기 때문). PNG는 로고/앱 아이콘에만.

---

## 1. 범위

| 화면 | 기존 파일 | 이번 작업 |
|---|---|---|
| 수업 탭 | `pages/home/HomePage.tsx`, `components/home/GroupCard.tsx` | 전면 교체 |
| 일지 탭 | `pages/journal/JournalListPage.tsx`, `components/journal/*` | 전면 교체 |
| 하단 탭 | `components/common/BottomNav.tsx`, `HeaderActionButton.tsx` | 떠 있는 탭 + FAB로 교체 |
| 그룹 상세 | `pages/home/GroupDetailPage.tsx` | 교체 (5-6) |
| 그룹 추가/수정 | `pages/home/AddGroupPage.tsx` | 교체 + 반 색 선택 추가 (5-7) |
| 일지 쓰기 + 미리보기 | `pages/write/WritePage.tsx`, `components/write/*` | 교체, 미리보기는 아래에서 올라오는 시트 (5-8) |
| 일지 상세 | `pages/journal/JournalDetailPage.tsx` | 교체, 저장된 본문 텍스트 그대로 표시 (5-9) |
| 학생 (신규) | 새 페이지 `pages/home/StudentPage.tsx` (`/group/:id/student/:studentId`) | **새로 만듦.** 1단계는 '지난 수업' 타임라인만(이미 저장된 일지 `entries`로 계산). '이번 숙제'는 나중 (5-10) |

기존 토큰(`--color-primary` 초록 등)은 모든 화면을 옮기기 전까지 **지우지 말고** 새 토큰을 추가해요. 전부 옮긴 뒤 안 쓰는 토큰을 정리해요.

---

## 2. 디자인 토큰

`src/index.css`의 `@theme`에 추가 (이름은 기존과 겹치지 않게 `lg-` 접두어 예시).

### 2-1. 색

| 용도 | 값 |
|---|---|
| 배경 그라데이션 | `linear-gradient(165deg, #fdf6ef 0%, #fbeee9 45%, #f6e6ee 100%)` |
| 본문 글자 | `#2b2433` |
| 보조 글자(부제, 섹션 제목) | `#4a4255` |
| 흐린 글자(시간 범위, 학생 이름, 안내) | `#6f667a` |
| 비활성 아이콘/탭 | `#aaa2b3` |
| 예정 점(캘린더) | `#d6cede` |
| 진한 분홍(행동 글자, FAB 아이콘, "지난 일지 쓰기") | `#6e1d48` |
| 분홍 강조 글자/아이콘(일지 쓰기 줄) | `#b0557f` |
| 남은 일지 점 | `#e27aaa` (+ `box-shadow: 0 0 0 3px rgba(226,122,170,.2)`) |
| 이번 주 기록 점 | `#B298E7` |
| 형광펜 밑줄 | `rgba(245,184,213,.75)` |
| 구분선(카드 안) | `rgba(214,143,180,.3)` / 목록 구분선 `rgba(170,162,179,.25)` |

### 2-2. 반(그룹) 색 팔레트 — 꽃에 쓰는 값

| key | 이름 | base | tint(밝은 쪽) | shade(그늘) | line(테두리) |
|---|---|---|---|---|---|
| `lav` | 라벤더 | `#c4b0ef` | `#ebe3fb` | `#9f86dc` | `#a08bd6` |
| `pink` | 분홍 | `#f4b6d3` | `#fde6f1` | `#df8db5` | `#d68fb4` |
| `sky` | 하늘 | `#a9dbe3` | `#e3f5f8` | `#78bccb` | `#80bdcb` |
| `peach` | 복숭아 | `#f6c3a1` | `#fdeee3` | `#e39d72` | `#d99c77` |
| `fade` | 바랜(놓친 일지 전용) | `#e2dce5` | `#f5f2f6` | `#cbc2cf` | `#c4bbc7` |

잎·줄기(공통): 잎 그라데이션 `#cfe8c9 → #9ccc95`, 줄기 `#7fb57c`. 바랜 봉오리 줄기 `#b9c2b7`, 잎 `#e8eee6 → #cfd8cc`.
꽃 가운데(수술): 단색 `#f6c45a` (점 무늬 없음).

### 2-3. 글라스 / 그림자

```css
/* 모든 카드 (오늘 카드, 이번 주 카드, 캘린더, 완료 줄, 일지 카드, 지난 기록 목록) */
.lg-card {
  background: linear-gradient(160deg, rgba(255,255,255,.72), rgba(255,255,255,.5));
  -webkit-backdrop-filter: blur(18px) saturate(135%);
  backdrop-filter: blur(18px) saturate(135%);
  border: 1px solid rgba(255,255,255,.75);
  box-shadow: 0 12px 28px -16px rgba(150,95,110,.3), inset 0 1px 0 rgba(255,255,255,.95);
}
/* 떠 있는 요소: 상단 칩, 하단 탭 바 */
.lg-float {
  background: rgba(255,255,255,.52);
  -webkit-backdrop-filter: blur(22px) saturate(140%);
  backdrop-filter: blur(22px) saturate(140%);
  border: 1px solid rgba(255,255,255,.75);
  box-shadow: 0 14px 34px -14px rgba(150,95,110,.28), inset 0 1px 0 rgba(255,255,255,.85);
}
/* + 버튼 */
.lg-glass-strong {
  background: rgba(255,255,255,.78);
  -webkit-backdrop-filter: blur(22px);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255,255,255,.9);
  box-shadow: 0 10px 24px -10px rgba(150,95,110,.32), inset 0 1px 0 #fff;
}
/* 흰 알약 버튼 (수업 탭 '일지 쓰기', 활성 탭) */
.lg-solidpill { background: #fff; box-shadow: 0 6px 14px -8px rgba(150,95,110,.35); }
```

### 2-4. 모서리 (3단계 + 알약)

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--radius-sm` | 20px | 작은 카드(이번 주 카드, 학생 카드, 완료 줄), 캘린더 띠·목록 카드 |
| `--radius-md` | 24px | 보통 카드(일지 쓰기 학생 입력 카드, 텍스트 카드) |
| `--radius-lg` | 30px | 큰 카드(오늘 카드, 작성 전 카드) |
| `--radius-sheet` | 32px | 아래에서 올라오는 시트의 위 모서리 |
| `--radius-cell` | 16px | 캘린더 날짜 칸, 입력칸 |
| `rounded-full` | 999px | 칩, 탭, 알약 버튼, 선택형 묶음 |

시안에 있는 22px 모서리(캘린더 띠, 지난 기록 목록, 텍스트 카드)는 `--radius-sm`(20)으로 맞춰요. 눈으로 거의 구분되지 않아요.

### 2-5. 글자

| 요소 | 크기 / 굵기 | 기타 |
|---|---|---|
| 날짜 제목 "12월 16일" | 44px / 800 | 자간 `-0.05em`, 행간 1 |
| 날짜 부제 "수요일 · 수업 2개" | 16px / 600 | `#4a4255` |
| 섹션 제목 "오늘", "이번 주", "지난 기록" | 16px / 800 | `#4a4255` |
| 섹션 오른쪽 안내 "옆으로 넘겨 보기" | 12px / 400 | `#6f667a` |
| 카드 큰 시간 "15:00" | 38px / 800 | 자간 `-0.05em`, 행간 1.05 |
| 카드 반 이름 / 위 라벨 | 13px / 700 | `#6f667a` |
| 시간 범위 "~ 17:00", 학생 이름 | 13px / 400 | `#6f667a` |
| 이번 주 카드 반 이름 | 15px / 800 | 자간 `-0.03em` |
| 이번 주 카드 "내일 15:00" | 12px / 600 | `#4a4255` |
| 이번 주 카드 "화 · 목 · 3명" | 11px / 400 | `#6f667a` |
| 칩 / 탭 라벨 | 13px / 700 | |

### 2-6. 배경 색 덩어리 (화면 공통, `pointer-events: none`)

| | 크기 | 위치 | 색 | blur | 애니메이션 |
|---|---|---|---|---|---|
| 1 | 300px | left -90, top 120 | `rgba(178,152,231,.32)` | 18px | drift1 18s |
| 2 | 320px | right -120, top -40 | `rgba(245,184,213,.36)` | 20px | drift2 22s |
| 3 | 280px | right -60, bottom 80 | `rgba(248,201,168,.32)` | 22px | drift3 20s |

모두 `radial-gradient(circle, 색, 투명 68%)`, 원형.


### 2-7. 간격과 레이아웃 규칙 ⭐

**화면 코드에는 간격 숫자를 직접 쓰지 않아요.** 간격은 아래 토큰과 공통 레이아웃 컴포넌트(5-0)가 책임지고, 화면은 컴포넌트를 조립만 해요. 5장의 화면 설명에 나오는 `Card lg`, `Section` 같은 이름은 이 컴포넌트를 뜻해요.

간격 단계는 Tailwind 기본(4px 단위)을 그대로 써요: `1`=4 · `2`=8 · `3`=12 · `4`=16 · `5`=20 · `6`=24 · `8`=32.

| 토큰 | 값 | 뜻 |
|---|---|---|
| `--space-screen-x` | 20px | 화면 좌우 여백. **모든 화면 20px 하나로 통일** (시안의 22px도 20으로) |
| `--space-section` | 12px | 섹션 안 요소 사이, 카드와 카드 사이 |
| `--space-section-gap` | 24px | 섹션과 다음 섹션 사이(섹션 제목 위 여백) |
| `--space-header-top` | 20px | 화면 맨 위 ~ 윗줄(칩·뒤로가기) |
| `--space-header` | 16px | 윗줄 ~ 큰 제목, 큰 제목 ~ 첫 섹션 |
| `--space-bottom-safe` | 120px | 하단 탭/버튼 바에 가리지 않게 본문 아래 확보하는 여백 |

**카드 크기 3종** (`Card` 컴포넌트의 `size`)

| size | 안쪽 여백 | 모서리 | 쓰는 곳 |
|---|---|---|---|
| `sm` | 14px | `--radius-sm` | 이번 주 카드, 학생 카드, 완료 줄, 캘린더 띠(6px 예외), 목록 카드(세로 4 · 가로 16) |
| `md` | 18px | `--radius-md` | 일지 쓰기 학생 입력 카드, 제목·본문 텍스트 카드 |
| `lg` | 20px | `--radius-lg` | 오늘 카드, 작성 전 카드 |

카드 안 요소 사이 간격은 `sm`=10, `md`=16, `lg`=14(오늘 카드)·16(작성 전 카드)으로 두되, 이것도 `Card` 안에서 정하고 화면에서 덮어쓰지 않아요.

**컨트롤 높이**: 입력칸 50 · 알약 버튼 52 · 선택형 묶음 칸 40 · 칩 40 · 뒤로가기 44 · `+` 버튼 62.

---

## 3. 애니메이션

```css
@keyframes drift1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(28px,22px) scale(1.08)} }
@keyframes drift2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-24px,30px) scale(.94)} }
@keyframes drift3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(18px,-26px) scale(1.06)} }
@keyframes sway   { 0%,100%{transform:rotate(-5deg)} 50%{transform:rotate(5deg)} }
@keyframes spin   { 0%,100%{transform:rotate(0)} 50%{transform:rotate(10deg)} }
@keyframes bloomIn{ 0%{transform:scale(.2) rotate(-40deg);opacity:0} 60%{transform:scale(1.12) rotate(6deg);opacity:1} 100%{transform:scale(1) rotate(0)} }
@keyframes pop    { 0%{opacity:0;transform:translate(0,0) rotate(0) scale(.6)} 30%{opacity:1} 100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1)} }
@keyframes rise   { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
@keyframes breathe{ 0%,100%{transform:scale(1);opacity:.9} 50%{transform:scale(1.12);opacity:1} }
@keyframes nudge  { 0%,100%{transform:translateX(0)} 50%{transform:translateX(3px)} }

.sway   { animation: sway 3.6s ease-in-out infinite }            /* 새싹·봉오리 */
.spin   { animation: spin 6s ease-in-out infinite }              /* 핀 꽃의 꽃잎 */
.bloomIn{ animation: bloomIn .9s cubic-bezier(.2,.8,.2,1) both }  /* 막 피어날 때 1회 */
.pop    { animation: pop 1.1s ease-out both; pointer-events:none }/* 꽃잎 톡 */
.rise   { animation: rise .7s cubic-bezier(.2,.7,.2,1) both }     /* 등장, 요소마다 delay .05s~ */
.orb    { animation: breathe 6s ease-in-out infinite }            /* 오늘 카드 모서리 그라데이션 */
.nudge  { animation: nudge 1.8s ease-in-out infinite }            /* 일지 쓰기 화살표 */

@media (prefers-reduced-motion: reduce) {
  .rise,.orb,.nudge,.blob,.sway,.spin,.bloomIn,.pop { animation: none !important }
}
```

- 새싹/봉오리의 흔들림 기준점: 새싹 `transform-origin: 20px 36px`, 봉오리 `20px 37px` (viewBox 40 기준, 줄기 밑동).
- **꽃잎 톡(pop)**: 꽃이 피는 순간 꽃 상자 가운데에서 작은 꽃잎 4장이 튀어나가며 사라짐. 꽃잎 하나 = 7×11px, `border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%`, 배경 = 반 색 tint, 테두리 1px = 반 색 line, 위치 `left:50%; top:45%; margin:-5px 0 0 -3px`.
  4장의 `--dx, --dy, --r`: `(-34px,-26px,-40deg)`, `(30px,-30px,35deg)`, `(-30px,18px,-120deg)`, `(34px,16px,110deg)`. delay `.25s, .30s, .35s, .40s`.
- `bloomIn`/`pop`은 **일지를 저장하고 돌아온 직후 한 번만** 재생(예: 저장 시 `sessionStorage`에 `justBloomed=<groupId>:<date>`를 넣고, 목록 화면이 읽은 뒤 지움). 평소에는 정지된 꽃.

---

## 4. 데이터 변경

### 4-1. 반 색

```ts
// types/group.ts
export type GroupColor = 'lav' | 'pink' | 'sky' | 'peach'
export interface Group {
  id: string
  name: string
  students: Student[]
  schedule?: GroupSchedule
  color?: GroupColor   // 새 필드 (옵셔널로 두고 읽을 때 보정)
}
```
- 이미 localStorage에 저장된 그룹은 `color`가 없음 → `groupStorage`에서 읽을 때 **그룹 순서대로** `lav → pink → sky → peach → lav …` 자동 배정 후 저장.
- 그룹 추가/수정 화면에 4색 동그라미 중 하나를 고르는 줄 추가(기본값 = 다음 순서 색).
- 색 → 팔레트 값은 `components/flower/palette.ts`의 상수 하나에서만 관리.

### 4-2. 꽃 상태 판정

```ts
type FlowerState = 'sprout' | 'bud' | 'bloom' | 'missed'

function getFlowerState(group, date, now, journals): FlowerState {
  const written = journals.some(j => j.groupId === group.id && isSameDay(j.classDate ?? j.createdAt, date))
  if (written) return 'bloom'
  const end = combine(date, group.schedule.endTime)
  if (now < end) return 'sprout'                     // 아직 수업이 안 끝남(시작 전 포함)
  if (isSameDay(date, now)) return 'bud'             // 오늘 끝났는데 아직 안 씀
  return 'missed'                                     // 지난 날, 안 씀 → 바랜 봉오리
}
```
- `bud`/`missed`가 "남은 일지" 개수.
- **1단계에서 `Journal`에 `classDate`(수업 날짜, `YYYY-MM-DD`)를 추가해요.** 일지 쓰기 주소의 `?date=`를 그대로 저장하고, 없으면 오늘 날짜. 이미 저장된 일지는 읽을 때 `createdAt`의 날짜로 채워요.
  다음 날 몰아서 써도 꽃·캘린더·학생 기록이 수업한 날에 붙게 하려는 것이고, 나중 서버 단계에서도 그대로 써요.

### 4-3. 캘린더 꽃 색

그날 **작성 완료된** 일지들의 반 색을 수업 시작 시간 순으로 모은 배열.
- 0개 → 꽃 없음(아래 5-3 참조)
- 1개 → 단색 그라데이션 꽃
- 2개 이상 → 소용돌이 섞기 꽃(부록 B). 같은 색 반이 두 번 나와도 그대로 넣음.

### 4-4. 학생별 기록 (학생 화면용, 1단계)

새 저장 구조는 필요 없어요. 일지마다 이미 저장되는 `entries`(학생 ID별 숙제 상태·진도·숙제 범위)를 모아서 만들어요.
```ts
// utils/studentHistory.ts
interface StudentRecord { date: string; groupId: string; status: HomeworkStatus; progressUnit: string; homeworkText: string }
function getStudentHistory(studentId, journals): StudentRecord[]   // classDate 최신순
function getHomeworkSummary(records, n = 10)  // { total, done } → "최근 10번 중 숙제 8번" (결석은 total에서 제외)
```
- `homeworkText`는 `formatJournal.ts`의 숙제 줄 만드는 함수(`formatHomeworkLine`)를 export해서 재사용.

---

## 5. 컴포넌트

### 5-0. 공통 레이아웃 컴포넌트 (`src/components/layout/`)

모든 화면은 이 컴포넌트로만 조립해요. 간격·여백·모서리는 전부 여기 안에서 2-4, 2-7 토큰으로 정해요.

| 컴포넌트 | 하는 일 |
|---|---|
| `Screen` | 배경 그라데이션 + 색 덩어리, 좌우 `--space-screen-x`, 아래 `--space-bottom-safe`. `bottom="tabs" \| "bar" \| "none"` |
| `ScreenHeader` | 윗줄(왼쪽: 뒤로가기 또는 비움 / 오른쪽: 칩·아이콘 버튼) + 큰 제목(44/800) + 부제(16/600) + 선택적 꽃(48px). props: `back`, `right`, `title`, `subtitle`, `flower` |
| `Section` | 섹션 제목(16/800 `#4a4255`) + 오른쪽 보조 글자(12) + 내용. 내용 간격 `--space-section`, 다음 섹션과 `--space-section-gap` |
| `Card` | 글라스 카드. `size="sm" \| "md" \| "lg"`, `as`(div/a/button), `orb`(오늘 카드 모서리 그라데이션 색) |
| `HScroll` | 오늘 카드 가로 스크롤(스냅, 스크롤바 숨김, **`flex-shrink:0` 내장**), 좌우 여백은 화면 여백과 맞춤 |
| `TileGrid` | 2열 그리드(gap 10) — 이번 주 카드, 학생 카드 |
| `SegmentedPills` | 선택형 묶음(선택 = 흰 알약) |
| `Field` | 입력칸 |
| `BottomBar` | 하단 버튼 바(글라스 바 + 흰 알약/글자 버튼) |
| `Sheet` | 아래에서 올라오는 시트(덮개 + 손잡이 + 머리 + 내용 + 하단 바) |
| `FloatingNav` | 메인 화면 하단 탭 + `+` 버튼 |

화면 예:
```tsx
<Screen bottom="tabs">
  <ScreenHeader right={<Chip dot="pink">남은 일지 1</Chip>} title="12월 16일" subtitle="수요일 · 수업 2개" />
  <Section title="오늘" hint="옆으로 넘겨 보기">
    <HScroll>{today.map(c => <TodayCard key={c.id} {...c} />)}</HScroll>
  </Section>
  <Section title="이번 주">
    <TileGrid>{week.map(c => <WeekTile key={c.id} {...c} />)}</TileGrid>
  </Section>
</Screen>
```

### 5-1. 꽃 (`src/components/flower/`)

| 컴포넌트 | props | 원본 |
|---|---|---|
| `Sprout` | `color, size=40, animate=true` | 부록 A-1 |
| `Bud` | `color, size=40, faded=false, animate=true` | 부록 A-2, A-3 |
| `Bloom` | `color, size=40, spin=true, justBloomed=false` | 부록 A-4 |
| `PetalPop` | `color` | 3장 "꽃잎 톡" |
| `ClassFlower` | `color, state: FlowerState, size, justBloomed` → 위 셋 중 골라 그림 | |
| `CalendarFlower` | `colors: GroupColor[], size=28, justBloomed=false` | 부록 A-5, B |

- 모든 SVG에 `aria-hidden="true"`, 상태는 옆 글자로 전달.
- 그라데이션·필터 id는 `useId()`로 고유하게.
- 사용 크기: 오늘 카드/일지 카드 **56px**(64px 상자 안), 이번 주 카드 **30px**(32px 상자), 완료 줄 **30px**, 지난 기록 **24~28px**, 캘린더 **28px**.
- 꽃 뒤에 흰 배경 상자 **없음**. 상자는 정렬용 투명 영역만.

### 5-2. 공통 레이아웃

```
┌──────────────────────────────┐
│                  (● 남은 일지 1) │  ← ScreenHeader 윗줄 오른쪽: 칩
│ 12월 16일                     │  ← 44/800
│ 수요일 · 수업 2개              │  ← ScreenHeader 제목 · 부제
│ …본문…                        │
│                               │
│ ( ⌂ 수업 |  ▤ )        (  +  ) │  ← 하단 떠 있는 바
└──────────────────────────────┘
```
- 화면 루트: `Screen bottom="tabs"`.
- **상단 칩**: 수업 탭 = 분홍 점 + "남은 일지 N"(N = 오늘까지 bud+missed). 일지 탭 = 라벤더 점 + "이번 주 기록 N". N=0이면 칩 숨김 또는 "모두 작성했어요".
- **부제**: 수업 탭 "요일 · 수업 N개"(오늘 수업 수), 일지 탭 "요일 · 남은 일지 N개".
- **하단 바** (`FloatingNav`, 화면 좌우 여백과 같은 위치, 아래 22px + safe-area):
  - 탭(`FloatingNav` 내부 값): `.lg-float`, 폭 200, 안쪽 여백 5, `rounded-full`, 탭 사이 4. 각 탭 높이 52.
    활성 = `.lg-solidpill` 흰 알약 + 아이콘 + 라벨(13/700, `#2b2433`). 비활성 = 아이콘만, `#aaa2b3`.
    아이콘: 수업 = 집 모양, 일지 = 문서 모양(기존 `DocumentIcon`).
  - `+` 버튼: `.lg-glass-strong`, 62×62 원, 아이콘 26px `#6e1d48`, 선 1.6.
    수업 탭에서 → `/group/new`, 일지 탭에서 → `/write`.
- 첫 진입 시 칩 → 제목 → 섹션 → 카드 순서로 `.rise`(delay 0, .05, .1, .16, .22 …).

### 5-3. 수업 탭

**① 오늘** (섹션 제목 + 오른쪽 "옆으로 넘겨 보기", 오늘 수업이 1개면 안내 숨김)

가로 스크롤 줄: `HScroll` (카드 사이 12, 스냅). ⚠️ `HScroll`에 `flex-shrink:0`이 꼭 들어가야 해요 — 빠지면 세로 공간이 모자랄 때 카드 줄이 납작해져 버튼이 잘려요.

오늘 카드(시간 순): `Card lg` + `orb`, 폭 256, 세로 배치.
- 오른쪽 위 모서리 그라데이션(`.orb`): 150px 원, `right:-40px; top:-50px`, `radial-gradient(circle at 40% 40%, {반 base} .9, {다음 색 base} .5 55%, transparent 72%)`, `filter: blur(10px)`.
- 윗줄: [꽃 상자 64px] + 글자 묶음(gap 2)
  - 반 이름 13/700 `#6f667a`
  - 시작 시간 38/800
  - "~ 끝 시간" 13 `#6f667a`
  - 학생 이름 "김서연 · 이지호" 13 `#6f667a`, `margin-top:6px` (시간 **아래** 별도 줄)
- 꽃 상자 64px는 정렬용 투명 영역. **꽃 뒤 흰 배경 없음.**
- 아랫줄(카드 맨 아래에 붙여 두 카드 높이를 맞춤):
  - `sprout` → "수업 전" 13/700 `#6f667a` (min-height 46으로 정렬)
  - `bud` → **일지 쓰기 줄(12-a)** — 일지 탭 5-4의 작성 전 카드와 **완전히 같은 컴포넌트**(`WriteJournalLink`). → `/write/:groupId?date=오늘`
  - `bloom` → ✓ + "일지 작성 완료" 13/700 `#6f667a` (막 쓴 직후엔 "일지 작성 완료 · 꽃이 피었어요")
- 오늘 수업이 2개면 끝까지 넘겼을 때 첫 카드가 왼쪽에 ~100px 걸쳐 보이는 게 정상(보드 "오늘 넘겨본 모습").
- 오늘 수업이 없으면 섹션 대신 빈 상태 한 줄 카드("오늘은 수업이 없어요").

**② 이번 주** (섹션 제목 + 오른쪽 "가까운 순")

오늘 이후 이번 주에 남은 수업, 가까운 순. `TileGrid`.
이번 주 카드: `Card sm`, **가로 배치**(새싹 | 글자).
- 왼쪽: 새싹(반 색) 30px, 32px 상자 — 이번 주 카드는 **항상 새싹**
- 오른쪽 글자 **두 줄만**: 반 이름 15/800 · "내일 15:00"(오늘 기준 내일/요일) 12/600 `#4a4255`. (요일·인원 줄은 넣지 않음)
- 카드 전체가 `/group/:id` 링크

### 5-4. 일지 탭

**① 주간 캘린더 띠** — `Card sm`(안쪽 여백만 6px 예외), 7열 그리드.
각 날짜 칸(`--radius-cell`, 세로 gap 4):
- 요일 12/600 → 꽃 자리(높이 28) → 날짜 13/500
- 꽃 자리:
  - 그날 쓴 일지 있음 → `CalendarFlower`(4-3의 색 배열)
  - 수업 있는데 아직 쓴 게 없음 → 5px 점 `#d6cede`
  - 수업 없음 → 비움
- 선택된 날: 배경 흰색 + `box-shadow: 0 8px 16px -8px rgba(150,95,110,.4)`, 글자 `#2b2433`, 날짜 800. 나머지 글자 `#6f667a`.
- 주 넘기기/월 선택(기존 `MonthPickerPopover`)은 띠 위에 작게 유지해도 됨(최종 3 보드에는 생략).

**② 선택한 날의 수업** (카드 사이 `--space-section`)

- **작성 완료 줄**: `Card sm`, 높이 58, 가로 배치.
  [핀 꽃 30px] + 시간 16/800(폭 46) + "중1" 15/700 + 학생 13 `#6f667a` + 오른쪽 "✓ 완료" 12/700 `#6f667a`. → 일지 상세.
- **작성 전 카드**(bud): `Card lg`.
  - 윗줄: [봉오리 56px / 64 상자] + 글자(“중2 · 김서연, 이지호” 13/700 · 시작 시간 38/800 · "~ 19:00" 13)
    ※ "아직 작성 전이에요" 문구는 **넣지 않음**.
  - **일지 쓰기 줄 (12-a 확정, `WriteJournalLink`)**: 전체 폭 버튼, 위에 구분선 `1px solid rgba(214,143,180,.3)` + 위 여백 14, 배경 없음, 양끝 정렬.
    - 왼쪽: 연필 아이콘 16px `#b0557f` + "일지 쓰기" 15/700 `#2b2433`, 글자에 형광펜 밑줄
      `background: linear-gradient(transparent 62%, rgba(245,184,213,.75) 62%, rgba(245,184,213,.75) 92%, transparent 92%); padding: 0 2px`
    - 오른쪽: 화살표 18px `#b0557f`, `.nudge`
    - 누르면 `/write/:groupId?date=선택한 날`
  - 저장 후 돌아오면: 봉오리 → 핀 꽃(`bloomIn` + 꽃잎 톡), 아랫줄은 "✓ 일지 작성 완료 · 꽃이 피었어요", 캘린더의 그날 꽃도 `bloomIn`으로 다시 피며 색 추가.
- **미래 수업**(오늘 이후 날짜 선택): 새싹 + "예정" 칩, 버튼 없음.

**③ 지난 기록** (섹션 "지난 기록" + 오른쪽 "전체 보기" 12/700 `#6f667a`)

`Card sm` 목록(세로 4 · 가로 16). 각 줄 높이 54, 줄 사이 `1px solid rgba(170,162,179,.25)`.
- 쓴 일지: [핀 꽃 24~28px] + 날짜 "12.14 월" 13/700 `#6f667a`(폭 52) + 반 이름 14/700 + 학생 13/400 `#6f667a` + 오른쪽 `›`
- **놓친 일지**(missed): [바랜 봉오리] + … + 오른쪽 "지난 일지 쓰기" 12/700 `#6e1d48` → 그 날짜로 일지 쓰기

### 5-5. 하위 화면 공통 규칙

수업/일지 메인 화면과 **같은 문법만** 써요. 새 장식(카드마다 그라데이션 덩어리, 보라 숫자, 성 이니셜 동그라미, 카드 안 회색 라벨 등)은 넣지 않아요.

- 배경·색 덩어리·글자색·글라스 카드: 메인과 동일.
- **윗줄과 큰 제목**: `ScreenHeader back`. 왼쪽 뒤로가기(44px 원, `.lg-float`, 화살표 `#4a4255`), 오른쪽은 글라스 칩 또는 둥근 아이콘 버튼. 큰 제목은 메인과 같은 44/800 + 부제, 반이 정해진 화면은 `flower`(48px, 반 색, 상태에 맞게).
- **섹션**: `Section` (제목은 카드 **밖**, 메인과 동일).
- 화면 루트: `Screen bottom="bar"` (하단 버튼 바가 없는 화면은 `"none"`).
- **하단 버튼 바**: `BottomBar` — 메인 하단 탭과 같은 모양(글라스 바, 알약 사이 4).
  - 주 행동 = **흰 알약**(`.lg-solidpill`, 높이 52, 15/700 `#2b2433`, 그림자 `0 6px 14px -6px rgba(150,95,110,.35)`)
  - 보조 행동 = 배경 없는 글자(15/700 `#6f667a`), 삭제 = 글자 `#b35a6e`
  - 바 뒤로 배경이 비치지 않게 아래쪽에 `linear-gradient(180deg, rgba(246,230,238,0), rgba(246,230,238,.85) 40%)` 깔기.
- **선택형 버튼 묶음 `SegmentedPills`**(요일, 학생 탭, 숙제 상태, 반 색): 하단 탭과 같은 모양. 글라스 바(`.lg-float`, radius 999, padding 4) 안에서 **선택된 것만 흰 알약**, 나머지는 배경 없는 글자 `#8f869a` 600. 높이 38~40.
- **입력칸 `Field`** (컴포넌트 내부 값): `background: rgba(255,255,255,.62); border: 1px solid rgba(255,255,255,.85); border-radius: 16px; height: 50px; padding: 0 16px; font-size: 16px; box-shadow: inset 0 1px 2px rgba(150,95,110,.08)`. placeholder `#aaa2b3`.
- **학생 카드**: 메인 '이번 주' 카드와 같은 `Card sm` + `TileGrid`. 세 줄 — 이름 15/800, "고1 · 1학기" 12/600 `#4a4255`, 교재 11 `#6f667a`. 아바타·그라데이션 없음.

### 5-6. 그룹 상세 (`GroupDetailPage`)
- 윗줄 오른쪽 칩: 라벤더 점 + "학생 N명".
- 제목: [반 꽃 48px] "중1" / 부제 "월 · 수 · 금 · 15:30 – 16:30".
- **학생**: 학생 카드 2열 그리드, 각 카드 끝에 `›`(`#aaa2b3`). 누르면 **학생 화면(5-10)**.
- (나중 단계) 학생 위에 **이번 숙제** 표가 추가돼요 — 9장 참고. 1단계 화면에는 넣지 않아요.
- 하단 바: [흰 알약: 연필 + "그룹 수정"] [글자: 휴지통 + "삭제" `#b35a6e`]. 삭제는 확인 후 실행.

### 5-7. 그룹 추가/수정 (`AddGroupPage`)
- 제목: 수정 = "그룹 수정" / 부제 "중1 · 학생 1명". 추가 = "그룹 추가" / 부제 "새 반을 만들어요".
- 섹션 순서: **이름**(입력칸) → **반 색**(오른쪽 "꽃 색으로 보여요") → **요일** → **시간** → **학생**.
- 반 색: 선택형 묶음 안에 4칸, 각 칸에 해당 색 새싹 36px. 선택된 칸만 흰 알약 + 새싹 흔들림. 추가 시 기본값은 다음 순서 색.
- 요일: 선택형 묶음 7칸(월~일). **선택된 요일 = 흰 알약**(테두리·보라색 없음).
- 시간: 입력칸 두 개 사이 `~`, 값은 굵게 700, 오른쪽에 시계 아이콘 `#aaa2b3`.
- 학생: 학생 카드 2열 + 마지막 칸에 "+ 학생 추가"(배경 `rgba(255,255,255,.35)`, `--radius-sm`, 14/700 `#6f667a`, 테두리 없음). 학생 카드 끝 아이콘은 `›`.
  - 학생 카드를 누르면 **학생 정보 시트**(5-7-1)가 열려요. "+ 학생 추가"는 같은 시트를 빈칸으로 열어요.
  - 학생 빼기는 시트 안 "반에서 빼기"로만 해요(카드에서 바로 빼지 않음 — 실수 방지).
- 하단 바: 흰 알약 "저장" 하나(바 전체 폭). 필수값이 없으면 글자 `#aaa2b3`로 비활성.

#### 5-7-1. 학생 정보 시트 (보드 "그룹 수정 > 학생 정보")
- 그룹 추가/수정 화면 위에 덮개 + 아래에서 올라오는 시트(5-8 미리보기 시트와 같은 껍데기: 위 모서리 32px, 손잡이, 배경 `linear-gradient(180deg, #fdf6ef, #f8ebee)`).
- 머리: "학생 정보" 22/800 + 오른쪽 반 이름 13/700 `#6f667a`.
- 항목(기존 `Student` 타입 그대로), 각 항목 위 작은 제목 13/700 `#6f667a`:
  - **이름**: 입력칸
  - **학교**: 선택형 묶음 "초등 / 중등 / 고등" (= `elementary / middle / high`)
  - **학년** + **학기** 한 줄에 나란히: 학년 선택형 묶음(초등 1~6, 중·고 1~3) / 학기 "1학기 · 2학기"
  - **교재**: 여러 개 선택. 칩이 줄바꿈되며 배치, 선택 = 흰 알약 + 앞에 ✓, 미선택 = 배경 `rgba(255,255,255,.45)` 글자 `#8f869a`. 목록 = 기존 `Textbook` 값.
- 시트 하단 바: [글자 "반에서 빼기" `#b35a6e`] [흰 알약 "저장"]. 새 학생이면 "반에서 빼기" 대신 "취소".

### 5-8. 일지 쓰기 (`WritePage`)
- 윗줄 오른쪽 칩: 분홍 점 + "0 / 2 작성"(학생 수 중 입력 끝낸 수).
- 제목: [반 봉오리 48px] "중2" / 부제 "12월 16일 수요일 · 17:00 – 19:00". (그룹 선택이 필요하면 제목을 누르면 반 목록 시트가 뜨는 방식 권장 — 기존 `<select>` 대신)
- 학생 탭: 선택형 묶음(학생 이름들). 선택 = 흰 알약.
- 학생 입력 카드: `Card md`. 카드 **안** 작은 제목은 13/700 `#6f667a`:
  - **숙제**: 선택형 묶음 "했어요 / 안 했어요 / 결석" (= `done / not-done / absent`). 결석이면 아래 항목 흐리게(opacity .5) + 입력 막기.
  - **진도**: 입력칸, placeholder "단원 · 예: 이차방정식".
  - **숙제 낸 범위**: 교재마다 한 줄 = 교재 이름(13/700 `#4a4255`, 폭 40) + [시작] ~ [끝] 입력칸. 프린트 줄은 체크 전엔 opacity .5.
- **반 전체 메모**(섹션 제목, 카드 밖) + 큰 입력칸(높이 84).
- 하단 바: [글자: 눈 아이콘 + "미리보기"] [흰 알약: "다음 학생 이름 쓰기 →"]. 마지막 학생이면 흰 알약 = "미리보기"로 바뀌고 왼쪽 글자 버튼은 숨김.

**미리보기 시트** (보드 "일지 쓰기 (미리보기)")
- 쓰던 화면 위에 덮개 `rgba(74,58,82,.22)` + `backdrop-filter: blur(3px)`.
- 아래에서 올라오는 시트: 최대 높이 78%, 위 모서리 32px, 배경 `linear-gradient(180deg, #fdf6ef, #f8ebee)`, 그림자 `0 -18px 40px -20px rgba(110,60,90,.45)`. 맨 위 손잡이 40×5 `rgba(170,162,179,.45)`.
- 머리: "미리보기" 22/800 + 오른쪽 "보내는 그대로 저장돼요" 13/700 `#6f667a`.
- **제목** 카드 / **본문** 카드: 5-9의 텍스트 카드와 **똑같은** 모양. 내용은 `formatJournal()` 결과 그대로.
- 시트 하단 바: [글자 "고치기" → 시트 닫기] [흰 알약 ✓ "일지 저장"]. 저장 후 일지 탭으로 돌아가 꽃 피는 애니메이션(3장).

### 5-9. 일지 상세 (`JournalDetailPage`)
- 화면에 보이는 것 = 복사되는 것. **저장된 `title`/`content` 텍스트를 그대로** 보여주고 학생별로 다시 쪼개지 않아요. (`entries`는 계속 저장 — 수정 화면 복원과 나중의 학생 관리 페이지용)
- 윗줄 오른쪽: 둥근 아이콘 버튼 2개(수정 = 연필 `#4a4255`, 삭제 = 휴지통 `#b35a6e`).
- 제목: [반 핀 꽃 48px] "11월 30일" / 부제 "월요일 · 중1 · 15:30 – 16:30".
- **제목** 섹션 → 텍스트 카드: `title`.
- **본문** 섹션(오른쪽 "최종 수정 11/30 21:19") → 텍스트 카드: `content`.
- 텍스트 카드: `Card md`, 15px, 행간 1.65, `white-space: pre-wrap`.
- 하단 바: [글자: 복사 아이콘 + "제목 복사"] [흰 알약: 복사 아이콘 + "본문 복사"]. 복사 후 1.5초간 글자를 "복사했어요"로 바꿔 알려주기.

### 5-10. 학생 (`StudentPage`, 신규) — 1단계는 '지난 수업'만
- 윗줄: 왼쪽 뒤로가기, 오른쪽 둥근 연필 버튼 → 학생 정보 시트(5-7-1) 열기(수정 후 저장).
- 제목: "김서연" 44/800 / 부제 "중2 · 2학기 · 최근 10번 중 숙제 8번"(4-4 요약, 기록이 3번 미만이면 요약 생략). 학생 화면은 제목 옆 꽃 없음.
- **(나중) 이번 숙제** 섹션 — 서버 단계에서 추가(9장). 1단계에서는 **렌더링하지 않음**.
- **지난 수업** 섹션(오른쪽 보조 글자 "숙제 했으면 꽃") — 카드 **없는** 타임라인:
  - 한 줄 = [날짜 열 40px: "12.16" 14/800 + 요일 11 `#8f869a`] [표시 열 24px] [내용]
  - 표시: 숙제 했어요 = 반 색 캘린더 꽃(부록 A-5, 22px) · 안 했어요 = 회색 점 6px `#d6cede` · 결석 = 가로 선 8×2px `#c9c1d0`
  - 표시 열 아래로 세로선 2px `rgba(170,162,179,.28)`이 다음 줄까지 이어짐(마지막 줄은 없음). 줄 간격 `padding-bottom: 18px`.
  - 내용: 진도 14/700 `#2b2433` + 아래 "숙제 {범위}" 13 `#6f667a`. 결석이면 "결석" 14/700 `#8f869a` 한 줄.
  - 최신순, 처음엔 10개 + 맨 아래 "더 보기".
- 기록이 하나도 없으면: "아직 기록이 없어요" 한 줄(14 `#8f869a`).
- 하단 버튼 바 없음.

---

## 6. 구현 순서 (권장)

1. `index.css`에 2장 토큰(색·글라스·모서리·**간격**)과 3장 애니메이션 추가.
1-1. `components/layout/` 공통 레이아웃 컴포넌트(5-0) 먼저 만들기. 이후 화면 코드에서는 간격 숫자를 직접 쓰지 않기.
2. `types/group.ts`에 `color` 추가 + `groupStorage` 읽기 시 자동 배정 + 그룹 폼에 색 선택.
3. `components/flower/` — `palette.ts`, `Sprout`, `Bud`, `Bloom`, `PetalPop`, `ClassFlower`, `CalendarFlower`(부록 A·B 그대로 옮기기). 임시 데모 페이지에서 4색 × 4상태, 캘린더 꽃 15조합을 한 번에 띄워 확인.
4. 공통: 상단 칩, `FloatingNav`(떠 있는 탭 + FAB).
5. 수업 탭(`HomePage`) → 오늘 가로 카드, 이번 주 그리드.
6. 일지 탭(`JournalListPage`) → 캘린더 띠, 완료 줄, 작성 전 카드(12-a), 지난 기록.
7. 일지 저장 후 "막 피어남" 1회 애니메이션 연결.
8. 하위 화면: 공통 부품(뒤로가기 윗줄, 큰 제목, 섹션 제목, 하단 버튼 바, 선택형 묶음, 입력칸, 학생 카드, 아래에서 올라오는 시트)을 먼저 만들고 → 일지 상세 → 그룹 상세 → 그룹 추가/수정 + 학생 정보 시트 → 일지 쓰기 + 미리보기 시트 순서로 교체.
   - `WriteJournalLink`(12-a 일지 쓰기 줄)는 수업 탭·일지 탭이 같이 쓰는 컴포넌트로 하나만 만들기.
   - 마지막으로 학생 화면(5-10): `classDate` 추가(4-2) → `studentHistory` 유틸(4-4) → 화면.
9. 확인: 390×844와 작은 화면(360×740)에서 카드 잘림 없는지, `prefers-reduced-motion`에서 움직임 멈추는지, 다크 모드는 이번 범위 아님.

---

## 7. 지금 레포에서 같이 정리할 것

- `src/assets/`에 앱과 무관한 큰 파일이 있음: `SKCT_Windows.zip`(약 100MB), `ICT_REPORTX_SETUP.exe`, `ICT_REPORTX_SETUP (1).exe`. GitHub는 100MB 초과 파일을 거부하니 레포 밖으로 옮기기.
- 모든 화면을 옮긴 뒤 예전 초록 토큰과 `--shadow-fab` 중복 정의(`@theme` 안에서 뒤의 초록 값이 이김) 정리하기.

## 8. 아직 정하지 않은 것

- 이번 주 카드를 눌렀을 때 그룹 상세로 갈지, 그날 일지로 갈지(기본값: 그룹 상세).
- 반 색이 4개를 넘을 때 팔레트 확장 여부.

---

## 9. 나중 단계 참고 (1단계에서는 만들지 않음)

서버(Spring Boot) 연결 후에 만들 화면들이에요. 디자인은 캔버스 최종 3 줄에 있어요. 1단계 작업 중에 이 화면용 자리를 미리 만들 필요는 없어요.

| 단계 | 화면 (캔버스 보드) | 요점 |
|---|---|---|
| 숙제(선생님) | **숙제 나누기** | 일지 저장 후, 숙제 범위를 다음 수업 전날까지 하루 분량으로 자동 분배. 학생 탭 → 교재별 카드 → 요일 칸(쪽수 + 범위). 칸 선택 시 흰 알약 + − / + 로 분량 이동, 요일 글자 누르면 "쉬는 날". 하단: "나중에" / "학생들에게 보내기" |
| 숙제(선생님) | **그룹 상세 › 이번 숙제** | 학생 줄 × 요일 칸. 했으면 반 색 캘린더 꽃(부록 A-5), 안 했으면 회색 점 6px `#d6cede`, 아직 안 온 날은 빈칸. 오늘 요일만 14/800 진하게, 나머지 12/500 `#8f869a`. 교재·쪽수는 표에 넣지 않음(학생마다 숙제가 다를 수 있음) |
| 숙제(선생님) | **학생 › 이번 숙제** | (제목·'지난 수업'은 1단계에 이미 있음, 5-10) 지난 수업 위에 추가. ① 이번 숙제: 날짜별 줄(꽃/회색 점 + 요일 + 범위 + 오른쪽 "20:41 완료"·"10시 넘음"(분홍)·"아직"·"예정"), 섹션 제목 오른쪽에 분홍 글자 "알림 보내기". ② 지난 수업: 카드 없는 타임라인(날짜 · 꽃/점/결석 선 · 세로선 · 진도 굵게 + "숙제 범위" 흐리게) |
| 학생 접속 | **학생 첫 접속 (코드)** | 새싹 + "학생 코드" + 6칸 입력(헷갈리는 글자 0/O, 1/I/L 제외). 전용 링크로 오면 생략 |
| 학생 접속 | **학생 첫 접속 (시작)** | 이름 크게 + 반 정보로 본인 확인 → ① 홈 화면에 추가 안내 ② 알림 켜기(흰 "켜기"). 아이폰은 Safari와 홈 화면 앱의 저장 공간이 달라 홈 화면 앱 첫 실행 때 코드를 다시 받을 수 있어야 함 |
| 학생 화면 | **학생용 오늘 숙제 (하기 전 / 1개 / 2개 / 다 한 뒤)** | 위 카드: 식물 + 하늘색 물뿌리개 장면(숫자 없음). 체크 수에 따라 새싹 → 작은 봉오리(80) → 큰 봉오리(100) → 꽃(+꽃잎 톡), 체크할 때마다 물방울이 하나씩 떨어짐. 숙제 목록: 카드 하나에 줄마다 왼쪽 물방울(안 함 = 점선 빈 물방울, 함 = 하늘색 채운 물방울) + "쎈 p.46–47"(한 것은 흐리게). 아래 "이번 주" 띠(한 날 꽃 · 오늘 봉오리 · 남은 날 점 · 수업일 "수업"). 흙·화분 없음 |

데이터·API 개요(서버 단계):
- `Assignment`(반/학생, 교재, 시작~끝, 단위=쪽, 내준 날, 마감=다음 수업일), `DailyTask`(숙제, 학생, 날짜, 시작~끝, 완료 시각)
- 학생 접속: 학생마다 **전용 링크 토큰**(긴 무작위) + **학생 코드**(6자리). 어느 쪽으로 들어와도 `POST /api/student/session` → 기기 세션 토큰 발급(DB에는 해시). 학생 권한은 자기 숙제 조회·체크만.
- 코드 시도 횟수 제한, 선생님이 학생 화면에서 코드 재발급(이전 링크·코드·세션 폐기).
- 푸시: VAPID + web-push, 밤 10시 `@Scheduled(cron = "0 0 22 * * *", zone = "Asia/Seoul")`로 미완료 학생 알림, 선생님은 하루 한 번 요약 알림.

## 부록 A. 꽃 SVG 원본 (색은 자리표시자)

캔버스에서 쓴 그림을 그대로 옮긴 것이에요. `{base} {tint} {shade} {line}`은 4장의 반 색 팔레트 값으로 바꾸고, `ID`는 컴포넌트마다 `useId()`로 만든 고유값으로 바꿔야 해요(한 화면에 같은 꽃이 여러 개 나오면 id가 겹쳐 그라데이션이 깨져요). viewBox는 모두 `0 0 40 40`이고, `width/height`는 props로 받아요. JSX로 옮길 때 `stroke-width → strokeWidth`, `stop-color → stopColor` 처럼 camelCase로 바꿔 주세요.

### A-1. 새싹 `Sprout` (수업 전)
```svg
<svg viewBox="0 0 40 40"><defs><filter id="gID" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"></feTurbulence><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.15" result="a"></feColorMatrix><feComposite in="SourceGraphic" in2="a" operator="in"></feComposite></filter><linearGradient id="fID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="{tint}"></stop><stop offset="1" stop-color="{base}"></stop></linearGradient></defs><g class="sway" style="transform-origin: 20px 36px"><path d="M19.6 36.4 C20.4 32.2 19.2 27.6 20.3 23.1 C20.6 21.6 20.4 20.6 20.1 19.4" stroke="#7fb57c" stroke-width="2" stroke-linecap="round" fill="none"></path><g filter="url(#gID)"><path d="M19.9 22.6 C17.6 22.9 13.4 22.4 10.9 19.6 C8.9 17.4 8.6 14.3 8.9 12.4 C12.6 12.2 16.4 13.6 18.4 16.4 C19.6 18.1 20.1 20.4 19.9 22.6Z" fill="url(#fID)"></path><path d="M19.9 22.6 C16.4 22.2 13 20.6 11.2 18.1 C14.8 18.9 17.7 20.3 19.9 22.6Z" fill="{shade}" opacity=".55"></path><path d="M20.4 19.8 C22.2 19.9 26.4 18.6 28.6 15.6 C30.2 13.4 30.6 10.6 30.2 8.8 C26.9 9 23.6 10.6 21.9 13.3 C20.8 15.1 20.3 17.6 20.4 19.8Z" fill="url(#fID)"></path><path d="M20.4 19.8 C23.6 18.9 26.6 16.8 28.2 14.1 C25.3 15.6 22.6 17.5 20.4 19.8Z" fill="{shade}" opacity=".55"></path></g><path d="M19.9 22.6 C17.6 22.9 13.4 22.4 10.9 19.6 C8.9 17.4 8.6 14.3 8.9 12.4 C12.6 12.2 16.4 13.6 18.4 16.4 C19.6 18.1 20.1 20.4 19.9 22.6Z" fill="none" stroke="{line}" stroke-width="1" stroke-linejoin="round"></path><path d="M20.4 19.8 C22.2 19.9 26.4 18.6 28.6 15.6 C30.2 13.4 30.6 10.6 30.2 8.8 C26.9 9 23.6 10.6 21.9 13.3 C20.8 15.1 20.3 17.6 20.4 19.8Z" fill="none" stroke="{line}" stroke-width=".9" stroke-linejoin="round"></path><path d="M18.6 21.4 C15.6 19.6 13 17.2 11.6 14.6" stroke="{line}" stroke-width=".5" stroke-linecap="round" fill="none" opacity=".5"></path></g></svg>
```

### A-2. 흔들리는 봉오리 `Bud` (수업 끝 · 일지 전)
```svg
<svg viewBox="0 0 40 40"><defs><filter id="gID" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n"></feTurbulence><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.15" result="a"></feColorMatrix><feComposite in="SourceGraphic" in2="a" operator="in"></feComposite></filter><linearGradient id="fID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="{tint}"></stop><stop offset="1" stop-color="{base}"></stop></linearGradient><linearGradient id="lID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#cfe8c9"></stop><stop offset="1" stop-color="#9ccc95"></stop></linearGradient></defs><g class="sway" style="transform-origin: 20px 37px"><g transform="rotate(0 20 37)"><path d="M20.3 37 C19.6 33 20.6 29.4 20 25.6 C19.8 24.4 20 23.6 20.2 22.6" stroke="#7fb57c" stroke-width="2" stroke-linecap="round" fill="none"></path><g filter="url(#gID)"><path d="M20.1 31.6 C17.6 31.6 14.6 30.4 13.2 27.6 C12.6 26.4 12.6 25.4 12.8 24.6 C15.6 24.8 18 26.2 19.3 28.4 C19.8 29.4 20.1 30.4 20.1 31.6Z" fill="url(#lID)"></path><path d="M20.4 23.6 C16.4 23.8 13.6 20.6 13.4 16.6 C13.2 12.4 15.6 9.2 18.4 7.4 C19.2 6.9 19.9 6.6 20.6 6.5 C22.4 8.2 25.8 11.2 26.6 15.4 C27.4 19.6 24.6 23.4 20.4 23.6Z" fill="url(#fID)"></path><path d="M20.4 23.6 C24.4 23.2 26.9 19.8 26.6 15.4 C26 11.9 23.8 9.4 21.9 7.7 C23.3 11.4 23.9 15.9 22.4 19.6 C21.9 21.1 21.2 22.5 20.4 23.6Z" fill="{shade}" opacity=".55"></path><path d="M14.6 19.9 C16.2 22.3 18.4 23.7 20.4 23.6 C22.6 23.5 24.6 22.1 25.9 19.9 C24.2 21 22.6 21.3 21.4 20.4 C20.9 21.4 19.8 21.6 18.9 20.9 C17.6 21.4 15.9 21.1 14.6 19.9Z" fill="url(#lID)"></path></g><path d="M20.4 23.6 C16.4 23.8 13.6 20.6 13.4 16.6 C13.2 12.4 15.6 9.2 18.4 7.4 C19.2 6.9 19.9 6.6 20.6 6.5 C22.4 8.2 25.8 11.2 26.6 15.4 C27.4 19.6 24.6 23.4 20.4 23.6Z" fill="none" stroke="{line}" stroke-width="1" stroke-linejoin="round"></path><path d="M20.6 7.2 C19.4 10.8 19.2 15.4 20.6 19.6" stroke="{line}" stroke-width=".5" stroke-linecap="round" fill="none" opacity=".5"></path></g></g></svg>
```

### A-3. 바랜 봉오리 `Bud faded` (놓친 일지)
색은 고정(회보라). 살짝 기울어져 있고 흔들리지 않아요.
```svg
<svg viewBox="0 0 40 40"><defs><filter id="gID" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n"></feTurbulence><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.15" result="a"></feColorMatrix><feComposite in="SourceGraphic" in2="a" operator="in"></feComposite></filter><linearGradient id="fID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#f5f2f6"></stop><stop offset="1" stop-color="#e2dce5"></stop></linearGradient><linearGradient id="lID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#e8eee6"></stop><stop offset="1" stop-color="#cfd8cc"></stop></linearGradient></defs><g class="" style="transform-origin: 20px 37px"><g transform="rotate(-8 20 37)"><path d="M20.3 37 C19.6 33 20.6 29.4 20 25.6 C19.8 24.4 20 23.6 20.2 22.6" stroke="#b9c2b7" stroke-width="2" stroke-linecap="round" fill="none"></path><g filter="url(#gID)"><path d="M20.1 31.6 C17.6 31.6 14.6 30.4 13.2 27.6 C12.6 26.4 12.6 25.4 12.8 24.6 C15.6 24.8 18 26.2 19.3 28.4 C19.8 29.4 20.1 30.4 20.1 31.6Z" fill="url(#lID)"></path><path d="M20.4 23.6 C16.4 23.8 13.6 20.6 13.4 16.6 C13.2 12.4 15.6 9.2 18.4 7.4 C19.2 6.9 19.9 6.6 20.6 6.5 C22.4 8.2 25.8 11.2 26.6 15.4 C27.4 19.6 24.6 23.4 20.4 23.6Z" fill="url(#fID)"></path><path d="M20.4 23.6 C24.4 23.2 26.9 19.8 26.6 15.4 C26 11.9 23.8 9.4 21.9 7.7 C23.3 11.4 23.9 15.9 22.4 19.6 C21.9 21.1 21.2 22.5 20.4 23.6Z" fill="#cbc2cf" opacity=".55"></path><path d="M14.6 19.9 C16.2 22.3 18.4 23.7 20.4 23.6 C22.6 23.5 24.6 22.1 25.9 19.9 C24.2 21 22.6 21.3 21.4 20.4 C20.9 21.4 19.8 21.6 18.9 20.9 C17.6 21.4 15.9 21.1 14.6 19.9Z" fill="url(#lID)"></path></g><path d="M20.4 23.6 C16.4 23.8 13.6 20.6 13.4 16.6 C13.2 12.4 15.6 9.2 18.4 7.4 C19.2 6.9 19.9 6.6 20.6 6.5 C22.4 8.2 25.8 11.2 26.6 15.4 C27.4 19.6 24.6 23.4 20.4 23.6Z" fill="none" stroke="#c4bbc7" stroke-width="1" stroke-linejoin="round"></path><path d="M20.6 7.2 C19.4 10.8 19.2 15.4 20.6 19.6" stroke="#c4bbc7" stroke-width=".5" stroke-linecap="round" fill="none" opacity=".5"></path></g></g></svg>
```

### A-4. 활짝 핀 꽃 `Bloom` (일지 작성 완료)
꽃잎 6장, 겹치지 않음, 가운데는 단색 노랑 `#f6c45a`. 꽃잎 그룹에 `.spin`(천천히 까딱), 막 피어날 때 바깥 그룹에 `.bloomIn`.
```svg
<svg viewBox="0 0 40 40"><defs><filter id="gID" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" result="n"></feTurbulence><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.15" result="a"></feColorMatrix><feComposite in="SourceGraphic" in2="a" operator="in"></feComposite></filter><linearGradient id="fID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="{tint}"></stop><stop offset="1" stop-color="{base}"></stop></linearGradient><linearGradient id="lID" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#cfe8c9"></stop><stop offset="1" stop-color="#9ccc95"></stop></linearGradient></defs><path d="M20.2 38 C19.4 34.4 20.6 31 20 27.6" stroke="#7fb57c" stroke-width="2" stroke-linecap="round" fill="none"></path><g filter="url(#gID)"><path d="M20.1 34.4 C22.6 34.4 25.8 33 27 30.2 C27.4 29.2 27.4 28.4 27.2 27.6 C24.4 27.9 21.9 29.4 20.8 31.6 C20.4 32.4 20.1 33.4 20.1 34.4Z" fill="url(#lID)"></path></g><g style="transform-origin: 20px 17px"><g class="spin" style="transform-origin: 20px 17px"><g filter="url(#gID)"><path d="M20 14.4 C15.70 11.50 15.92 4.18 20.44 2.79 C24.08 4.18 24.30 11.50 20 14.4Z" transform="rotate(1.0 20 17)" fill="url(#fID)"></path><path d="M20 14.4 C16.09 11.43 16.28 3.94 19.97 2.52 C23.72 3.94 23.91 11.43 20 14.4Z" transform="rotate(61.9 20 17)" fill="url(#fID)"></path><path d="M20 14.4 C15.65 11.53 15.87 4.30 19.61 2.93 C24.13 4.30 24.35 11.53 20 14.4Z" transform="rotate(123.5 20 17)" fill="url(#fID)"></path><path d="M20 14.4 C15.83 11.68 16.04 4.83 20.07 3.53 C23.96 4.83 24.17 11.68 20 14.4Z" transform="rotate(179.8 20 17)" fill="url(#fID)"></path><path d="M20 14.4 C15.96 11.69 16.16 4.87 20.42 3.57 C23.84 4.87 24.04 11.69 20 14.4Z" transform="rotate(236.1 20 17)" fill="url(#fID)"></path><path d="M20 14.4 C15.70 11.72 15.92 4.95 19.64 3.66 C24.08 4.95 24.30 11.72 20 14.4Z" transform="rotate(302.1 20 17)" fill="url(#fID)"></path><path d="M20 14.4 C21.07 9.17 22.15 4.53 20.30 3.19 C23.87 4.53 24.08 11.50 20 14.4Z" transform="rotate(1.0 20 17)" fill="{shade}" opacity=".5"></path><path d="M20 14.4 C20.98 9.05 21.96 4.30 20.30 2.92 C23.52 4.30 23.72 11.43 20 14.4Z" transform="rotate(61.9 20 17)" fill="{shade}" opacity=".5"></path><path d="M20 14.4 C21.09 9.24 22.18 4.65 20.30 3.33 C23.92 4.65 24.13 11.53 20 14.4Z" transform="rotate(123.5 20 17)" fill="{shade}" opacity=".5"></path><path d="M20 14.4 C21.04 9.51 22.09 5.16 20.30 3.93 C23.75 5.16 23.96 11.68 20 14.4Z" transform="rotate(179.8 20 17)" fill="{shade}" opacity=".5"></path><path d="M20 14.4 C21.01 9.53 22.02 5.20 20.30 3.97 C23.64 5.20 23.84 11.69 20 14.4Z" transform="rotate(236.1 20 17)" fill="{shade}" opacity=".5"></path><path d="M20 14.4 C21.07 9.57 22.15 5.27 20.30 4.06 C23.87 5.27 24.08 11.72 20 14.4Z" transform="rotate(302.1 20 17)" fill="{shade}" opacity=".5"></path></g><path d="M20 14.4 C15.70 11.50 15.92 4.18 20.44 2.79 C24.08 4.18 24.30 11.50 20 14.4Z" transform="rotate(1.0 20 17)" fill="none" stroke="{line}" stroke-width=".85" stroke-linejoin="round"></path><path d="M20 14.4 C16.09 11.43 16.28 3.94 19.97 2.52 C23.72 3.94 23.91 11.43 20 14.4Z" transform="rotate(61.9 20 17)" fill="none" stroke="{line}" stroke-width=".85" stroke-linejoin="round"></path><path d="M20 14.4 C15.65 11.53 15.87 4.30 19.61 2.93 C24.13 4.30 24.35 11.53 20 14.4Z" transform="rotate(123.5 20 17)" fill="none" stroke="{line}" stroke-width=".85" stroke-linejoin="round"></path><path d="M20 14.4 C15.83 11.68 16.04 4.83 20.07 3.53 C23.96 4.83 24.17 11.68 20 14.4Z" transform="rotate(179.8 20 17)" fill="none" stroke="{line}" stroke-width=".85" stroke-linejoin="round"></path><path d="M20 14.4 C15.96 11.69 16.16 4.87 20.42 3.57 C23.84 4.87 24.04 11.69 20 14.4Z" transform="rotate(236.1 20 17)" fill="none" stroke="{line}" stroke-width=".85" stroke-linejoin="round"></path><path d="M20 14.4 C15.70 11.72 15.92 4.95 19.64 3.66 C24.08 4.95 24.30 11.72 20 14.4Z" transform="rotate(302.1 20 17)" fill="none" stroke="{line}" stroke-width=".85" stroke-linejoin="round"></path><g filter="url(#gID)"><path d="M16.1 17.2 C16 14.9 17.8 13.2 20.1 13.3 C22.4 13.4 24 15.1 23.8 17.4 C23.6 19.5 21.8 21 19.8 20.9 C17.8 20.8 16.2 19.3 16.1 17.2Z" fill="#f6c45a"></path></g><path d="M16.1 17.2 C16 14.9 17.8 13.2 20.1 13.3 C22.4 13.4 24 15.1 23.8 17.4 C23.6 19.5 21.8 21 19.8 20.9 C17.8 20.8 16.2 19.3 16.1 17.2Z" fill="none" stroke="{line}" stroke-width=".8"></path></g></g></svg>
```

### A-5. 캘린더 꽃 `CalendarFlower` — 한 반 (단색 그라데이션)
수술 없는 5장 꽃잎, 테두리 없음, 전체가 18° 회전.
```svg
<svg viewBox="0 0 40 40"><defs><filter id="gID" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="17" result="n"></feTurbulence><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.15" result="a"></feColorMatrix><feComposite in="SourceGraphic" in2="a" operator="in"></feComposite></filter><clipPath id="mID"><path d="M20 19.4 C16.38 16.45 13.75 9.73 17.70 6.24 C22.30 4.36 27.37 10.00 24.08 15.37 C22.63 17.79 20.60 19.20 20 19.4Z" transform="rotate(-2.7 20 20)"></path><path d="M20 19.4 C16.33 16.57 13.66 10.14 17.66 6.80 C22.34 5.00 27.48 10.40 24.14 15.54 C22.67 17.86 20.60 19.20 20 19.4Z" transform="rotate(71.8 20 20)"></path><path d="M20 19.4 C16.42 16.49 13.82 9.89 17.72 6.45 C22.28 4.60 27.28 10.15 24.03 15.44 C22.60 17.81 20.60 19.20 20 19.4Z" transform="rotate(146.5 20 20)"></path><path d="M20 19.4 C16.47 16.63 13.90 10.33 17.75 7.05 C22.25 5.28 27.19 10.58 23.98 15.62 C22.57 17.89 20.60 19.20 20 19.4Z" transform="rotate(213.9 20 20)"></path><path d="M20 19.4 C16.33 16.61 13.66 10.27 17.66 6.97 C22.34 5.19 27.48 10.52 24.14 15.60 C22.67 17.88 20.60 19.20 20 19.4Z" transform="rotate(288.7 20 20)"></path></clipPath><linearGradient id="fID" gradientUnits="userSpaceOnUse" x1="8" y1="6" x2="32" y2="34"><stop offset="0" stop-color="{base}"></stop><stop offset="1" stop-color="{shade}"></stop></linearGradient><radialGradient id="dID" gradientUnits="userSpaceOnUse" cx="20" cy="20" r="16"><stop offset=".45" stop-color="#5a4a6a" stop-opacity="0"></stop><stop offset="1" stop-color="#5a4a6a" stop-opacity=".12"></stop></radialGradient><radialGradient id="wID" gradientUnits="userSpaceOnUse" cx="20" cy="20" r="9"><stop offset="0" stop-color="#ffffff" stop-opacity=".38"></stop><stop offset=".4" stop-color="#ffffff" stop-opacity=".14"></stop><stop offset="1" stop-color="#ffffff" stop-opacity="0"></stop></radialGradient></defs><g style="transform-origin: 20px 20px"><g transform="rotate(18 20 20)"><g clip-path="url(#mID)"><g filter="url(#gID)"><rect x="0" y="0" width="40" height="40" fill="url(#fID)"></rect></g><rect x="0" y="0" width="40" height="40" fill="url(#dID)"></rect></g><path d="M18.68 14.70 C16.38 11.34 17.04 7.99 19.34 6.91" transform="rotate(-2.7 20 20)" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".2"></path><path d="M18.66 14.90 C16.33 11.68 17.00 8.47 19.33 7.44" transform="rotate(71.8 20 20)" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".2"></path><path d="M18.70 14.77 C16.42 11.47 17.07 8.17 19.35 7.11" transform="rotate(146.5 20 20)" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".2"></path><path d="M18.72 14.99 C16.47 11.84 17.11 8.69 19.36 7.68" transform="rotate(213.9 20 20)" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".2"></path><path d="M18.66 14.96 C16.33 11.79 17.00 8.62 19.33 7.60" transform="rotate(288.7 20 20)" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".2"></path><circle cx="20" cy="20" r="9" fill="url(#wID)"></circle></g></g></svg>
```

## 부록 B. 캘린더 꽃 — 여러 반 색 섞기 (TypeScript)

두 반 이상이면 반 색들이 가운데에서 바람개비처럼 휘감겨 나오고(소용돌이), 경계는 블러로 부드럽게 섞여요. 투두메이트 체크 느낌에 그라데이션을 더 넣은 형태예요. 꽃잎 모양과 하이라이트는 아래 고정값을 그대로 쓰면 돼요.

```ts
// components/flower/calendarFlowerGeometry.ts
export const CAL_PETALS = [
  { d: 'M20 19.4 C16.38 16.45 13.75 9.73 17.70 6.24 C22.30 4.36 27.37 10.00 24.08 15.37 C22.63 17.79 20.60 19.20 20 19.4Z', rot: -2.7 },
  { d: 'M20 19.4 C16.33 16.57 13.66 10.14 17.66 6.80 C22.34 5.00 27.48 10.40 24.14 15.54 C22.67 17.86 20.60 19.20 20 19.4Z', rot: 71.8 },
  { d: 'M20 19.4 C16.42 16.49 13.82 9.89 17.72 6.45 C22.28 4.60 27.28 10.15 24.03 15.44 C22.60 17.81 20.60 19.20 20 19.4Z', rot: 146.5 },
  { d: 'M20 19.4 C16.47 16.63 13.90 10.33 17.75 7.05 C22.25 5.28 27.19 10.58 23.98 15.62 C22.57 17.89 20.60 19.20 20 19.4Z', rot: 213.9 },
  { d: 'M20 19.4 C16.33 16.61 13.66 10.27 17.66 6.97 C22.34 5.19 27.48 10.52 24.14 15.60 C22.67 17.88 20.60 19.20 20 19.4Z', rot: 288.7 }
]
export const CAL_HIGHLIGHTS = [
  { d: 'M18.68 14.70 C16.38 11.34 17.04 7.99 19.34 6.91', rot: -2.7 },
  { d: 'M18.66 14.90 C16.33 11.68 17.00 8.47 19.33 7.44', rot: 71.8 },
  { d: 'M18.70 14.77 C16.42 11.47 17.07 8.17 19.35 7.11', rot: 146.5 },
  { d: 'M18.72 14.99 C16.47 11.84 17.11 8.69 19.36 7.68', rot: 213.9 },
  { d: 'M18.66 14.96 C16.33 11.79 17.00 8.62 19.33 7.60', rot: 288.7 }
]

const CX = 20, CY = 20, R = 27, STEPS = 10

/** 반 색 n개 → 휘어진 부채꼴(blade) path n개. twist=110도 */
export function swirlBlades(colors: string[], twist = 110): { d: string; fill: string }[] {
  const n = colors.length
  const rad = (deg: number) => (deg * Math.PI) / 180
  const edge = (theta0: number) =>
    Array.from({ length: STEPS + 1 }, (_, t) => {
      const r = (R * t) / STEPS
      const a = rad(theta0 + (twist * t) / STEPS)
      return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const
    })
  return colors.map((fill, i) => {
    const a0 = -90 + (360 / n) * i
    const a1 = a0 + 360 / n
    const A = edge(a0)
    const B = edge(a1).reverse()
    const arc = Array.from({ length: 9 }, (_, j) => {
      const a = rad(a0 + twist + ((a1 - a0) * j) / 8)
      return [CX + R * Math.cos(a), CY + R * Math.sin(a)] as const
    })
    const pts = [...A, ...arc, ...B]
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L') + 'Z'
    return { d, fill }
  })
}
```

렌더 구조(여러 반일 때):
```tsx
<svg viewBox="0 0 40 40" width={size} height={size} style={{ overflow: 'visible' }}>
  <defs>
    <clipPath id={`m${id}`}>{CAL_PETALS.map(p => <path key={p.d} d={p.d} transform={`rotate(${p.rot} 20 20)`} />)}</clipPath>
    <filter id={`b${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={1.4} /></filter>
    {/* 부록 A-5의 grain 필터 g, 깊이 그라데이션 d, 가운데 빛 w 도 같이 */}
  </defs>
  <g className={animate ? 'bloomIn' : undefined} style={{ transformOrigin: '20px 20px' }}>
    <g transform="rotate(18 20 20)">
      <g clipPath={`url(#m${id})`}>
        <g filter={`url(#g${id})`}>
          <rect width="40" height="40" fill={colors[0]} />
          <g filter={`url(#b${id})`}>{swirlBlades(colors).map(b => <path key={b.fill} d={b.d} fill={b.fill} />)}</g>
        </g>
        <rect width="40" height="40" fill={`url(#d${id})`} />
      </g>
      {CAL_HIGHLIGHTS.map(h => <path key={h.d} d={h.d} transform={`rotate(${h.rot} 20 20)`} stroke="#fff" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".2" />)}
      <circle cx="20" cy="20" r="9" fill={`url(#w${id})`} />
    </g>
  </g>
</svg>
```
- 블레이드 색은 반 팔레트의 **base** 값을 써요.
- 한 반이면 블레이드 대신 `base → shade` 선형 그라데이션 하나(부록 A-5).
- 실제 크기 28px에서는 블러 `1.4`, 큰 미리보기에서는 `1.7`.
- 하이라이트는 일부러 연하게(선 opacity .2, 가운데 빛 .38/.14) — 4가지 상태 꽃과 톤을 맞춘 값이니 올리지 마세요.
