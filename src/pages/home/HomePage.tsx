import { useEffect, useRef, useState } from 'react'
import BouquetScene from '../../components/home/BouquetScene'
import SelectedGroupInfo from '../../components/home/SelectedGroupInfo'
import WeekPill from '../../components/home/WeekPill'
import Chip from '../../components/layout/Chip'
import Card from '../../components/layout/Card'
import HScroll from '../../components/layout/HScroll'
import Screen from '../../components/layout/Screen'
import ScreenHeader from '../../components/layout/ScreenHeader'
import Section from '../../components/layout/Section'
import TileGrid from '../../components/layout/TileGrid'
import WeekTile from '../../components/home/WeekTile'
import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { consumeJustBloomed, type JustBloomed } from '../../storage/justBloomed'
import { countRemainingJournals, getFlowerState, pickDefaultSelectedGroupId } from '../../utils/flowerState'
import {
  getDaysUntilWeekday,
  getTodayWeekday,
  WEEKDAY_FULL_LABEL_BY_VALUE,
  WEEKDAY_LABEL_BY_VALUE,
  WEEKDAY_ORDER,
} from '../../utils/scheduleOptions'
import { addDays, startOfDay } from '../../utils/weekRange'
import type { Group } from '../../types/group'

// 새싹(sprout) 상태의 남은 시간 문구가 1분마다 갱신되게 — 이 값 자체는 쓰지
// 않고, setInterval이 바뀔 때마다 리렌더만 일으켜 `now = new Date()`를 다시
// 계산하게 한다.
const CLOCK_TICK_MS = 60_000

function getTodayTitle(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

function HomePage() {
  const [groups] = useState(() => getGroups())
  const [journals] = useState(() => getJournals())
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [justBloomed, setJustBloomedState] = useState<JustBloomed | null>(null)
  const [, setClockTick] = useState(0)
  const hasConsumedJustBloomed = useRef(false)

  // design-spec.md 꽃병 영역: 새싹 상태의 남은 시간 문구를 1분마다 갱신 — 값
  // 자체는 쓰지 않고, 바뀔 때마다 리렌더만 일으켜 `now = new Date()`를 다시
  // 계산하게 한다.
  useEffect(() => {
    const id = setInterval(() => setClockTick((tick) => tick + 1), CLOCK_TICK_MS)
    return () => clearInterval(id)
  }, [])

  // design-spec.md 3장: 저장 직후 수업 탭으로 돌아왔을 때 딱 한 번만 그 카드의
  // 꽃이 피는 연출을 재생한다 — sessionStorage를 읽자마자 지워, 다시 들렀을 땐
  // 평소의 정지된 꽃으로 돌아온다. 읽기(지우기 포함)는 렌더가 아닌 effect에서,
  // ref로 한 번만 실행되게 막아 StrictMode의 effect 2회 실행에도 값을 잃지 않는다.
  useEffect(() => {
    if (hasConsumedJustBloomed.current) return
    hasConsumedJustBloomed.current = true
    setJustBloomedState(consumeJustBloomed())
  }, [])

  const now = new Date()
  const today = startOfDay(now)
  const todayWeekday = getTodayWeekday()

  const todayClasses = groups
    .filter((group) => group.schedule?.days.includes(todayWeekday))
    .map((group) => ({ group, state: getFlowerState(group, today, now, journals) }))
    .sort((a, b) => a.group.schedule!.startTime.localeCompare(b.group.schedule!.startTime))

  // design-spec.md 5-2: "남은 일지 N" = 오늘 수업 중 아직 못 쓴 것(bud) + 지난
  // 수업 중 놓친 것(missed)의 합.
  const remainingCount = countRemainingJournals(groups, journals, today, now)

  // design-spec.md 5-3 ②: "이번 주" — 요일마다 따로가 아니라 그룹당 카드 1개.
  // 오늘 수업이 있는 그룹은 '오늘' 섹션에 이미 나오니 빼고, 남은 그룹마다
  // 가장 가까운 다음 수업일로 가까운 순 정렬한다. 둘째 줄은 "가장 가까운
  // 다음 수업 · 수업 요일 전체"(요일이 하나뿐이면 요일 목록은 생략).
  const weekGroups: { group: Group; nextDate: Date; caption: string }[] = []
  for (const group of groups) {
    const schedule = group.schedule
    if (!schedule || schedule.days.includes(todayWeekday)) continue

    let nextDay = schedule.days[0]
    let nextDaysUntil = 7
    for (const day of schedule.days) {
      const daysUntil = getDaysUntilWeekday(day, todayWeekday)
      if (daysUntil < nextDaysUntil) {
        nextDaysUntil = daysUntil
        nextDay = day
      }
    }

    const nextDate = addDays(today, nextDaysUntil)
    const nextDayLabel = nextDaysUntil === 1 ? '내일' : WEEKDAY_LABEL_BY_VALUE[nextDay]
    const timeLabel = `${nextDayLabel} ${schedule.startTime}`
    const allDaysLabel = WEEKDAY_ORDER.filter((day) => schedule.days.includes(day))
      .map((day) => WEEKDAY_LABEL_BY_VALUE[day])
      .join('·')
    const caption = schedule.days.length > 1 ? `${timeLabel} · ${allDaysLabel}` : timeLabel

    weekGroups.push({ group, nextDate, caption })
  }
  weekGroups.sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime())

  // design-spec.md 5-3: 시간표가 없는 그룹은 "오늘"에도 "이번 주"에도 나올 길이
  // 없어 그룹 상세로 들어갈 방법이 없었다 — "시간 미정" 섹션으로 보여준다.
  const unscheduledGroups = groups.filter((group) => !group.schedule)

  // design-spec.md 꽃병 영역: 처음 진입 시 기본 선택(일지 안 쓴 반 > 다음 수업
  // > 마지막 수업). 점을 누르면 그 뒤로는 이 state가 그대로 고정된다.
  const effectiveSelectedId = selectedGroupId ?? pickDefaultSelectedGroupId(todayClasses)
  const selectedEntry = todayClasses.find((entry) => entry.group.id === effectiveSelectedId) ?? null

  return (
    <Screen bottom="tabs">
      <ScreenHeader
        right={
          remainingCount > 0 ? (
            <Chip dotColor="var(--color-lg-dot-pending)" dotShadow="var(--lg-dot-pending-ring)">
              남은 일지 {remainingCount}
            </Chip>
          ) : (
            <Chip dotColor="var(--color-lg-dot-journal-done)" dotShadow="var(--lg-dot-journal-done-ring)">
              일지 모두 씀
            </Chip>
          )
        }
        title={getTodayTitle(today)}
        subtitle={`${WEEKDAY_FULL_LABEL_BY_VALUE[todayWeekday]} · 수업 ${todayClasses.length}개`}
      />

      {todayClasses.length === 0 ? (
        <div className="mt-lg-section-gap">
          <Card size="sm">
            <p className="text-lg-sm font-semibold text-lg-ink-faint">오늘은 수업이 없어요</p>
          </Card>
        </div>
      ) : (
        <div className="mt-lg-section-gap">
          <BouquetScene
            classes={todayClasses}
            selectedGroupId={effectiveSelectedId}
            onSelect={setSelectedGroupId}
            today={today}
            justBloomed={justBloomed}
          />
          {selectedEntry && (
            <div className="mt-2">
              <SelectedGroupInfo
                group={selectedEntry.group}
                state={selectedEntry.state}
                now={now}
                today={today}
              />
            </div>
          )}
        </div>
      )}

      {weekGroups.length > 0 && (
        <section className="mt-lg-section-gap">
          <div className="mb-2 flex items-end justify-between">
            <h2 className="text-lg-lg font-extrabold text-lg-ink-sub">이번 주</h2>
            <span className="text-lg-xs text-lg-ink-faint">가까운 순</span>
          </div>
          <HScroll>
            {weekGroups.map(({ group, caption }) => (
              <WeekPill key={group.id} group={group} caption={caption} />
            ))}
          </HScroll>
        </section>
      )}

      {unscheduledGroups.length > 0 && (
        <Section title="시간 미정">
          <TileGrid>
            {unscheduledGroups.map((group) => (
              <WeekTile key={group.id} group={group} caption="시간 미정" />
            ))}
          </TileGrid>
        </Section>
      )}
    </Screen>
  )
}

export default HomePage
