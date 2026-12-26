import type { CSSProperties } from 'react'

// docs/bouquet-spec.md 0: scene 좌표계 — 폭 390(화면 전체 폭 기준, 좌우 패딩
// 밖), 높이 340. 아래 모든 좌표는 이 scene의 왼쪽 위 기준 px다.
export const SCENE_WIDTH = 390
export const SCENE_HEIGHT = 340
export const SCENE_CENTER_X = 195

// docs/bouquet-spec.md 2: 둥근 띠 — 원 중심/반지름/각도 범위.
export const BAND_CENTER = { x: 195, y: 200 }
export const BAND_RADIUS = 165
export const BAND_ARC_MIN_DEG = -128
export const BAND_ARC_MAX_DEG = 128
export const BAND_DOT_CUT_DEG = 5

// docs/bouquet-spec.md 3: 수업 수별 띠 위 점 각도(시간순, 왼쪽이 음수).
export const DOT_ANGLES_BY_COUNT: Record<number, number[]> = {
  1: [0],
  2: [-42, 42],
  3: [-58, 0, 58],
  4: [-78, -26, 26, 78],
  5: [-104, -52, 0, 52, 104],
}

// docs/bouquet-spec.md 5: 반별 꽃 — 기준점 P, 수업 수별 기울기(θ)·길이(L)·
// 선택/나머지 크기(s). 선택된 반만 "선택 s", 나머지는 전부 "나머지 s" 하나.
export const FLOWER_POINT = { x: 195, y: 230 }

interface FlowerSpec {
  theta: number[]
  length: number[]
  selectedSize: number
  otherSize: number
}

export const FLOWER_SPEC_BY_COUNT: Record<number, FlowerSpec> = {
  1: { theta: [0], length: [18], selectedSize: 132, otherSize: 0 },
  2: { theta: [-24, 24], length: [14, 14], selectedSize: 142, otherSize: 122 },
  3: { theta: [-36, 0, 36], length: [8, 20, 6], selectedSize: 142, otherSize: 118 },
  4: { theta: [-44, -15, 15, 44], length: [6, 16, 16, 6], selectedSize: 130, otherSize: 106 },
  5: { theta: [-54, -27, 0, 27, 54], length: [2, 12, 20, 12, 2], selectedSize: 120, otherSize: 98 },
}

function clampCount(count: number): number {
  return Math.min(Math.max(count, 1), 5)
}

// 스펙 표는 1~5개까지만 정의한다 — 실사용에서 하루 수업이 6개를 넘는 경우는
// 없다고 보고, 넘으면 5개 배치를 그대로 재사용한다(표를 벗어난 값을 만들어
// 내지 않기 위함).
export function getDotAngles(count: number): number[] {
  return DOT_ANGLES_BY_COUNT[clampCount(count)]
}

export function getFlowerSpec(count: number): FlowerSpec {
  return FLOWER_SPEC_BY_COUNT[clampCount(count)]
}

// 각도 0 = 맨 위, 시계 방향 +. 좌표 = (cx + r·sin a, cy − r·cos a).
export function angleToPoint(
  centerX: number,
  centerY: number,
  angleDeg: number,
  radius: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180
  return { x: centerX + radius * Math.sin(rad), y: centerY - radius * Math.cos(rad) }
}

export interface DotLabelPlacement {
  x: number
  y: number
  transform: string
}

// docs/bouquet-spec.md 3: 이름 위치 — 점 각도(a)에 따라 세 구간으로 갈린다.
// |a|<20(맨 위)은 띠 중심에서 반지름 187 지점에 가운데 정렬, |a|>80(아래쪽
// 양 끝)은 점 아래 12px, 그 사이는 점 기준 좌/우로 치우쳐 위쪽에 붙는다.
export function getDotLabelPlacement(angleDeg: number, dotX: number, dotY: number): DotLabelPlacement {
  const abs = Math.abs(angleDeg)

  if (abs < 20) {
    const point = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, angleDeg, BAND_RADIUS + 22)
    return { x: point.x, y: point.y, transform: 'translate(-50%, -50%)' }
  }

  if (abs > 80) {
    return { x: dotX, y: dotY + 12, transform: 'translate(-50%, 0)' }
  }

  const x = angleDeg < 0 ? dotX - 12 : dotX + 13
  return { x, y: dotY - 17, transform: 'translate(-50%, -100%)' }
}

// docs/bouquet-spec.md 5: 꽃 아랫끝 A = (195 + L·sinθ, 230 − L·cosθ), 꽃
// 요소는 정사각형 s×s, left = Ax − s/2, top = Ay − 0.95·s, rotate(θdeg),
// transform-origin 50% 95%(꽃 SVG viewBox 40×40, 줄기 끝이 y≈38).
export function flowerBoxStyle(thetaDeg: number, length: number, size: number): CSSProperties {
  const a = angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, thetaDeg, length)
  return {
    position: 'absolute',
    left: a.x - size / 2,
    top: a.y - 0.95 * size,
    width: size,
    height: size,
    transformOrigin: '50% 95%',
    transform: `rotate(${thetaDeg}deg)`,
    transition: 'width .25s, height .25s, left .25s, top .25s',
  }
}

// docs/design/bouquet-reference: 꽃 SVG 자체는 줄기가 박스 아래쪽(y≈38/40)에서
// 끝나 화병 입구(P)까지 못 미친다 — 그 사이를 잇는 굵은 녹색 "줄기 그루터기".
// 꽃의 아랫끝 A에서 시작해 P를 지나 반대편으로 10px 더 간 점에서 끝나야,
// 화병 앞 레이어가 덮었을 때 줄기가 입구 그림자 속으로 들어가는 것처럼 보인다.
export function stemStubLine(thetaDeg: number, length: number): { from: { x: number; y: number }; to: { x: number; y: number } } {
  return {
    from: angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, thetaDeg, length),
    to: angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, thetaDeg + 180, 10),
  }
}
