import { useEffect, useRef, useState, type UIEvent } from 'react'
import Chip from '../../components/layout/Chip'
import Card from '../../components/layout/Card'
import HScroll from '../../components/layout/HScroll'
import Screen from '../../components/layout/Screen'
import ScreenHeader from '../../components/layout/ScreenHeader'
import Section from '../../components/layout/Section'
import TileGrid from '../../components/layout/TileGrid'
import TodayCard from '../../components/home/TodayCard'
import WeekTile from '../../components/home/WeekTile'
import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { consumeJustBloomed, type JustBloomed } from '../../storage/justBloomed'
import { countRemainingJournals, getFlowerState } from '../../utils/flowerState'
import {
  getDaysUntilWeekday,
  getTodayWeekday,
  WEEKDAY_FULL_LABEL_BY_VALUE,
  WEEKDAY_LABEL_BY_VALUE,
  WEEKDAY_ORDER,
} from '../../utils/scheduleOptions'
import { addDays, startOfDay, toDateParam } from '../../utils/weekRange'
import type { Group } from '../../types/group'

const TODAY_CARD_WIDTH = 256
const TODAY_CARD_GAP = 12

function getTodayTitle(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

function HomePage() {
  const [groups] = useState(() => getGroups())
  const [journals] = useState(() => getJournals())
  const [todayPage, setTodayPage] = useState(0)
  const [justBloomed, setJustBloomedState] = useState<JustBloomed | null>(null)
  const hasConsumedJustBloomed = useRef(false)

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

  const handleTodayScroll = (event: UIEvent<HTMLDivElement>) => {
    const index = Math.round(
      event.currentTarget.scrollLeft / (TODAY_CARD_WIDTH + TODAY_CARD_GAP),
    )
    setTodayPage(Math.min(Math.max(index, 0), Math.max(todayClasses.length - 1, 0)))
  }

  const todayHint =
    todayClasses.length <= 1
      ? undefined
      : todayPage === 0
        ? '옆으로 넘겨 보기'
        : `${todayPage + 1} / ${todayClasses.length}`

  return (
    <Screen bottom="tabs">
      <ScreenHeader
        right={
          remainingCount > 0 && (
            <Chip dotColor="var(--color-lg-dot-pending)" dotShadow="var(--lg-dot-pending-ring)">
              남은 일지 {remainingCount}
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
        <Section title="오늘" hint={todayHint}>
          <HScroll onScroll={handleTodayScroll}>
            {todayClasses.map(({ group, state }) => (
              <TodayCard
                key={group.id}
                group={group}
                state={state}
                today={today}
                justBloomed={
                  justBloomed?.groupId === group.id && justBloomed.date === toDateParam(today)
                }
              />
            ))}
          </HScroll>
        </Section>
      )}

      {weekGroups.length > 0 && (
        <Section title="이번 주" hint="가까운 순">
          <TileGrid>
            {weekGroups.map(({ group, caption }) => (
              <WeekTile key={group.id} group={group} caption={caption} />
            ))}
          </TileGrid>
        </Section>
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
