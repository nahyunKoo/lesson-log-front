# 수업 화면 꽃병(Bouquet) 정밀 스펙

PNG를 눈으로 따라 그리지 말고 **이 숫자를 그대로** 쓴다. 모든 좌표는 꽃병 영역(scene) 왼쪽 위 기준 px.

## 0. 영역
- scene: 폭 **390**(화면 전체 폭, 좌우 padding 없음), 높이 **340**, 헤더 아래 margin-top 8.
- 중심축 x = **195**.
- 그리는 순서(z-index): 빛 번짐 → 띠(0) → 화병 뒤(1) → 잎가지·흰 꽃(2) → 반별 꽃(3, 선택된 꽃 4) → 화병 앞(5) → 점·이름(6).

## 1. 꽃 뒤 빛 번짐 (빠지면 안 됨)
- 위치: left 50%(가운데), top 80, 크기 260×220, border-radius 50%
- background: `radial-gradient(circle, rgba(245,184,213,.55), rgba(248,201,168,.28) 50%, rgba(255,255,255,0) 72%)`
- filter: blur(14px), 기존 .orb 숨쉬기 애니메이션.

## 2. 둥근 띠
- 원 중심 **(195, 200)**, 반지름 **165**.
- 각도 기준: 0° = 맨 위, 시계 방향 +. 좌표 = (195 + 165·sin a, 200 − 165·cos a).
- 호는 **−128° ~ +128°** 구간만 그린다(아래쪽 열림). 각 점 위치 ±5°는 끊는다.
- stroke `rgba(176,85,127,.26)`, 1.5px, round cap.

## 3. 띠 위 점
| 수업 수 | 점 각도(시간순) |
|---|---|
| 1 | [0] |
| 2 | [−42, 42] |
| 3 | [−58, 0, 58] |
| 4 | [−78, −26, 26, 78] |
| 5 | [−104, −52, 0, 52, 104] |

- 점: 선택 안 됨 8px `#cfc8d6` / 선택됨 12px `#8f869a` + `box-shadow: 0 0 0 4px rgba(143,134,154,.18)`.
- 누르는 영역: 점 중심 44×44 투명 버튼.
- 이름 위치(점 중심 (x,y) 기준):
  - |a| < 20 (맨 위): 반지름 187 지점에 가운데 정렬 (translate(-50%,-50%))
  - |a| > 80 (아래쪽 양 끝): (x, y+12)에 위쪽 기준 가운데 (translate(-50%,0))
  - 그 외: 왼쪽 점은 (x−12, y−17), 오른쪽 점은 (x+13, y−17), translate(-50%,-100%)
- 글자: 선택됨 "중2 17:00" → 반 이름 13px/800 `#2b2433` + 시간 13px/700 `#6f667a`. 선택 안 됨 → 반 이름만 12px/700 `#8f869a`.

## 4. 화병 (크기 112×124, 위치 left 139, top 210)
화병 **뒤** SVG:
```html
<svg width="112" height="124" viewBox="0 0 112 124" style="overflow:visible"><ellipse cx="56" cy="121" rx="44" ry="4" fill="rgba(150,95,110,.14)"/><ellipse cx="56" cy="8" rx="19" ry="4.5" fill="#f7dfe4" stroke="#e2b6c2" stroke-width="1.4"/><ellipse cx="56" cy="8.4" rx="14.5" ry="3" fill="#c98fa0" opacity=".7"/></svg>
```
화병 **앞** SVG (목이 잘록하고 입구가 좁은 모양. 모양을 바꾸지 말 것):
```html
<svg width="112" height="124" viewBox="0 0 112 124" style="overflow:visible"><defs><radialGradient id="cer" cx=".38" cy=".42" r=".75"><stop offset="0" stop-color="#fffafa"/><stop offset=".55" stop-color="#fbe9ec"/><stop offset="1" stop-color="#f0d2d9"/></radialGradient></defs><path d="M37 8 A19 4.5 0 0 0 75 8 C74.5 18 76 24 84 32 C102 48 108 70 104 88 C99 110 80 120 56 120 C32 120 13 110 8 88 C4 70 10 48 28 32 C36 24 37.5 18 37 8 Z" fill="url(#cer)" stroke="#e2b6c2" stroke-width="1.5" stroke-linejoin="round"/><path d="M37.6 9.2 A18.4 4 0 0 0 74.4 9.2" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/><path d="M26 52 C18 64 17 82 24 96" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/><path d="M33 44 C31 46 29 48 28 50" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/></svg>
```
(radialGradient id는 페이지에서 겹치지 않게 useId 등으로 고유하게.)

## 5. 반별 꽃
- 기준점(줄기가 모이는 점) **P = (195, 230)** = 화병 입구 바로 아래.
- 수업 수별 값 (θ = 기울기, L = P에서 꽃 SVG 아랫끝까지 거리, s = 꽃 SVG 한 변):

| 수업 수 | θ | L | 선택 s | 나머지 s |
|---|---|---|---|---|
| 1 | [0] | [20] | 150 | – |
| 2 | [−24, 24] | [14, 14] | 142 | 122 |
| 3 | [−36, 0, 36] | [8, 20, 6] | 142 | 118 |
| 4 | [−44, −15, 15, 44] | [6, 16, 16, 6] | 130 | 106 |
| 5 | [−54, −27, 0, 27, 54] | [2, 12, 20, 12, 2] | 120 | 98 |

- 꽃 아랫끝 A = (195 + L·sinθ, 230 − L·cosθ).
- 꽃 요소: 정사각형 s×s, `left = Ax − s/2`, `top = Ay − 0.95·s`, `transform: rotate(θdeg)`, `transform-origin: 50% 95%`.
  (꽃 SVG는 viewBox 40×40, 줄기 끝이 y≈38이라 95%.)
- 줄기 끝은 화병 앞 레이어에 가려져야 한다. 꽃을 화병보다 아래 z에 두면 꽃 전체가 가려지니 **반드시 화병 뒤(1) < 꽃(3) < 화병 앞(5)**.
- 크기 변화는 transition 0.25s 정도.

## 6. 잎가지·작은 흰 꽃 (z 2)
- P에서 6가닥. (각도°, 길이): (−70,104) (−48,96) (48,98) (72,100) (−18,88) (20,86).
- 줄기: P → 끝점 사이 quadratic curve, stroke `#86bb80` 1.8px.
- 잎: 각 가닥의 50%·66%·80%·93% 지점에 좌우 번갈아(가닥 각도 ±55°), 길이 13px(끝은 11px), fill `#a8d3a0`, stroke `#7fb57c` 1px.
- 흰 꽃(꽃잎 5장, 반지름 8): |각도| > 40인 가닥 끝. 추가로 P 기준 (−62,−58) (66,−52) (−30,−96) (34,−92)에 반지름 6.5.

## 7. 아래 정보
- 이름 줄: 14px/700 `#6f667a` + chevron(›), 누르면 /group/:id/edit.
- 시간: 48px/800 + " ~ 19:00" 18px/700 `#6f667a`.
- 상태 줄: min-height 46, margin-top 6. 일지 쓰기 = 글자 가운데 정렬, 연필은 글자 왼쪽 absolute(간격 8).

## 8. 이번 주
- **2열 카드 그리드 말고 가로 스크롤 알약.**
- 알약: border-radius 999, padding 10 14 10 10, gap 8, 새싹 24px, 반 이름 14px/800, 둘째 줄 대신 같은 줄에 "내일 15:00 · 월·수" 12px/600 `#6f667a`.
- 제목 줄 margin-bottom 8. 스크롤 영역 좌우 padding 20.
- 화면 맨 아래 padding = 110 + safe-area-inset-bottom (하단 탭에 안 가리게).
