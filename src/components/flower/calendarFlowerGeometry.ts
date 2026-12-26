// design-spec.md 부록 A-5 · 부록 B — ported as-is.
export interface CalendarShapeDatum {
  d: string
  rot: number
}

export const CAL_PETALS: CalendarShapeDatum[] = [
  { d: 'M20 19.4 C16.38 16.45 13.75 9.73 17.70 6.24 C22.30 4.36 27.37 10.00 24.08 15.37 C22.63 17.79 20.60 19.20 20 19.4Z', rot: -2.7 },
  { d: 'M20 19.4 C16.33 16.57 13.66 10.14 17.66 6.80 C22.34 5.00 27.48 10.40 24.14 15.54 C22.67 17.86 20.60 19.20 20 19.4Z', rot: 71.8 },
  { d: 'M20 19.4 C16.42 16.49 13.82 9.89 17.72 6.45 C22.28 4.60 27.28 10.15 24.03 15.44 C22.60 17.81 20.60 19.20 20 19.4Z', rot: 146.5 },
  { d: 'M20 19.4 C16.47 16.63 13.90 10.33 17.75 7.05 C22.25 5.28 27.19 10.58 23.98 15.62 C22.57 17.89 20.60 19.20 20 19.4Z', rot: 213.9 },
  { d: 'M20 19.4 C16.33 16.61 13.66 10.27 17.66 6.97 C22.34 5.19 27.48 10.52 24.14 15.60 C22.67 17.88 20.60 19.20 20 19.4Z', rot: 288.7 },
]

export const CAL_HIGHLIGHTS: CalendarShapeDatum[] = [
  { d: 'M18.68 14.70 C16.38 11.34 17.04 7.99 19.34 6.91', rot: -2.7 },
  { d: 'M18.66 14.90 C16.33 11.68 17.00 8.47 19.33 7.44', rot: 71.8 },
  { d: 'M18.70 14.77 C16.42 11.47 17.07 8.17 19.35 7.11', rot: 146.5 },
  { d: 'M18.72 14.99 C16.47 11.84 17.11 8.69 19.36 7.68', rot: 213.9 },
  { d: 'M18.66 14.96 C16.33 11.79 17.00 8.62 19.33 7.60', rot: 288.7 },
]

const CX = 20
const CY = 20
const R = 27
const STEPS = 10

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
