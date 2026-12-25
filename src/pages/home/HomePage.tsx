import { useState, type UIEvent } from 'react'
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
import { getFlowerState } from '../../utils/flowerState'
import {
  getTodayWeekday,
  WEEKDAY_FULL_LABEL_BY_VALUE,
  WEEKDAY_LABEL_BY_VALUE,
  WEEKDAY_ORDER,
} from '../../utils/scheduleOptions'
import { addDays, getWeekStart, isSameDay, startOfDay, toDateParam } from '../../utils/weekRange'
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

  const now = new Date()
  const today = startOfDay(now)
  const todayWeekday = getTodayWeekday()
  const tomorrow = addDays(today, 1)

  const todayClasses = groups
    .filter((group) => group.schedule?.days.includes(todayWeekday))
    .map((group) => ({ group, state: getFlowerState(group, today, now, journals) }))
    .sort((a, b) => a.group.schedule!.startTime.localeCompare(b.group.schedule!.startTime))

  const remainingCount = todayClasses.filter(({ state }) => state === 'bud').length

  const weekStart = getWeekStart(today)
  const weekClasses: { group: Group; date: Date; dayLabel: string }[] = []
  for (const group of groups) {
    if (!group.schedule) continue
    for (const day of group.schedule.days) {
      const date = addDays(weekStart, WEEKDAY_ORDER.indexOf(day))
      if (date <= today) continue
      const dayLabel = isSameDay(date, tomorrow) ? '내일' : WEEKDAY_LABEL_BY_VALUE[day]
      weekClasses.push({ group, date, dayLabel })
    }
  }
  weekClasses.sort(
    (a, b) =>
      a.date.getTime() - b.date.getTime() ||
      a.group.schedule!.startTime.localeCompare(b.group.schedule!.startTime),
  )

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
              <TodayCard key={group.id} group={group} state={state} today={today} />
            ))}
          </HScroll>
        </Section>
      )}

      {weekClasses.length > 0 && (
        <Section title="이번 주" hint="가까운 순">
          <TileGrid>
            {weekClasses.map(({ group, date, dayLabel }) => (
              <WeekTile
                key={`${group.id}-${toDateParam(date)}`}
                group={group}
                dayLabel={dayLabel}
                time={group.schedule!.startTime}
              />
            ))}
          </TileGrid>
        </Section>
      )}
    </Screen>
  )
}

export default HomePage
