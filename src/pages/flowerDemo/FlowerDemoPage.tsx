import { Fragment, useState } from 'react'
import { CalendarFlower } from '../../components/flower/CalendarFlower'
import { ClassFlower } from '../../components/flower/ClassFlower'
import { GROUP_COLOR_PALETTE } from '../../components/flower/palette'
import type { FlowerState } from '../../types/flower'
import type { GroupColor } from '../../types/group'
import { GROUP_COLOR_ORDER } from '../../utils/groupColor'

// Temporary demo page (design-spec.md 6장 3단계) — not linked from any nav,
// just a throwaway screen to eyeball all states/colors in one place before
// wiring flowers into the real HomePage/JournalListPage redesign.

const STATES: FlowerState[] = ['sprout', 'bud', 'bloom', 'missed']
const STATE_LABELS: Record<FlowerState, string> = {
  sprout: '새싹 · 수업 전',
  bud: '봉오리 · 일지 전',
  bloom: '활짝 핀 꽃 · 완료',
  missed: '바랜 봉오리 · 놓침',
}

// All 15 non-empty subsets of the 4 group colors, smallest → largest.
function getAllNonEmptySubsets(colors: GroupColor[]): GroupColor[][] {
  const subsets: GroupColor[][] = []
  const total = 1 << colors.length

  for (let mask = 1; mask < total; mask++) {
    const subset: GroupColor[] = []
    for (let i = 0; i < colors.length; i++) {
      if (mask & (1 << i)) subset.push(colors[i])
    }
    subsets.push(subset)
  }

  return subsets.sort((a, b) => a.length - b.length)
}

const CALENDAR_SUBSETS = getAllNonEmptySubsets(GROUP_COLOR_ORDER)

export function FlowerDemoPage() {
  const [justBloomed, setJustBloomed] = useState(false)

  return (
    <div className="min-h-screen bg-[#faf6f2] p-4 pb-16">
      <h1 className="mb-1 text-2xl font-bold">꽃 데모 (/flower-demo)</h1>
      <p className="mb-6 text-sm text-gray-500">
        design-spec.md 6장 3단계 확인용 임시 페이지 — 어디서도 링크하지 않음.
      </p>

      <label className="mb-6 flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={justBloomed}
          onChange={(event) => setJustBloomed(event.target.checked)}
        />
        bloom에 justBloomed 적용 (bloomIn + 꽃잎 톡 1회 재생)
      </label>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-bold">4색 × 4상태 (56px)</h2>
        <div
          className="grid items-center gap-4"
          style={{ gridTemplateColumns: `80px repeat(${STATES.length}, 1fr)` }}
        >
          <div />
          {STATES.map((state) => (
            <div key={state} className="text-center text-xs text-gray-500">
              {STATE_LABELS[state]}
            </div>
          ))}

          {GROUP_COLOR_ORDER.map((color) => (
            <Fragment key={color}>
              <div className="text-sm font-semibold">{GROUP_COLOR_PALETTE[color].name}</div>
              {STATES.map((state) => (
                <div
                  key={`${color}-${state}`}
                  className="flex items-center justify-center rounded-xl bg-white/60 p-2"
                >
                  <ClassFlower
                    color={color}
                    state={state}
                    size={56}
                    justBloomed={state === 'bloom' && justBloomed}
                  />
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-bold">
          30px 경계 확인 — 24px(질감 없음) vs 56px(질감 있음)
        </h2>
        <div className="flex items-center gap-6">
          {(['sprout', 'bud', 'bloom'] as FlowerState[]).map((state) => (
            <div key={state} className="flex flex-col items-center gap-2">
              <span className="text-xs text-gray-500">{STATE_LABELS[state]}</span>
              <div className="flex items-end gap-3">
                <ClassFlower color="pink" state={state} size={24} />
                <ClassFlower color="pink" state={state} size={56} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">캘린더 꽃 — 15조합 (28px)</h2>
        <div className="flex flex-wrap gap-4">
          {CALENDAR_SUBSETS.map((subset) => (
            <div
              key={subset.join('-')}
              className="flex w-20 flex-col items-center gap-1 rounded-xl bg-white/60 p-2"
            >
              <CalendarFlower colors={subset} size={28} />
              <span className="text-center text-[11px] leading-tight text-gray-500">
                {subset.map((color) => GROUP_COLOR_PALETTE[color].name).join('+')}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
