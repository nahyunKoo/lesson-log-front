import { useEffect, useRef, useState } from 'react'

import { BouquetScene } from '../../components/home/BouquetScene'
import { SelectedGroupInfo } from '../../components/home/SelectedGroupInfo'
import { WeekPill } from '../../components/home/WeekPill'
import { WeekTile } from '../../components/home/WeekTile'
import { Card } from '../../components/layout/Card'
import { Chip } from '../../components/layout/Chip'
import { HScroll } from '../../components/layout/HScroll'
import { Screen } from '../../components/layout/Screen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Section } from '../../components/layout/Section'
import { TileGrid } from '../../components/layout/TileGrid'
import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { consumeJustBloomed, type JustBloomed } from '../../storage/justBloomed'
import {
  countRemainingJournals,
  getClassesToday,
  pickDefaultSelectedGroupId,
} from '../../utils/flowerState'
import { getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import { getUpcomingClasses } from '../../utils/upcomingClasses'
import { formatMonthDay, startOfDay } from '../../utils/weekRange'
import { useNow } from './useNow'

export function HomePage() {
  const [groups] = useState(getGroups)
  const [journals] = useState(getJournals)
  const [pickedGroupId, setPickedGroupId] = useState<string | null>(null)
  const [justBloomed, setJustBloomed] = useState<JustBloomed | null>(null)
  const hasConsumedJustBloomed = useRef(false)

  const now = useNow()
  const today = startOfDay(now)
  const todayWeekday = getWeekdayOf(today)
  const todayClasses = getClassesToday(groups, journals, now)
  const remainingCount = countRemainingJournals(groups, journals, today, now)
  const upcomingClasses = getUpcomingClasses(groups, todayWeekday)
  const unscheduledGroups = groups.filter((group) => !group.schedule)
  const selectedGroupId = pickedGroupId ?? pickDefaultSelectedGroupId(todayClasses)
  const selectedClass = todayClasses.find(({ group }) => group.id === selectedGroupId)

  // 읽으면 지워지는 값이라, 개발 모드에서 effect가 두 번 돌 때 잃지 않도록 ref로 한 번만 읽는다.
  useEffect(() => {
    if (hasConsumedJustBloomed.current) return
    hasConsumedJustBloomed.current = true
    setJustBloomed(consumeJustBloomed())
  }, [])

  return (
    <Screen bottom="tabs">
      <ScreenHeader
        right={
          remainingCount > 0 ? (
            <Chip dotColor="var(--color-lg-dot-pending)" dotShadow="var(--lg-dot-pending-ring)">
              남은 일지 {remainingCount}
            </Chip>
          ) : (
            <Chip
              dotColor="var(--color-lg-dot-journal-done)"
              dotShadow="var(--lg-dot-journal-done-ring)"
            >
              일지 모두 씀
            </Chip>
          )
        }
        title={formatMonthDay(today)}
        subtitle={`${WEEKDAY_FULL_LABEL_BY_VALUE[todayWeekday]} · 수업 ${todayClasses.length}개`}
      />

      {todayClasses.length === 0 ? (
        <div className="mt-lg-section-gap">
          <Card size="sm">
            <p className="text-lg-sm font-semibold text-lg-ink-faint">오늘은 수업이 없어요</p>
          </Card>
        </div>
      ) : (
        <div>
          <BouquetScene
            classes={todayClasses}
            selectedGroupId={selectedGroupId}
            onSelect={setPickedGroupId}
            today={today}
            justBloomed={justBloomed}
          />
          {selectedClass && (
            <div className="mt-2">
              <SelectedGroupInfo
                group={selectedClass.group}
                state={selectedClass.state}
                now={now}
                today={today}
              />
            </div>
          )}
        </div>
      )}

      {upcomingClasses.length > 0 && (
        <section className="mt-lg-section-gap">
          <div className="mb-2 flex items-end justify-between">
            <h2 className="text-lg-lg font-extrabold text-lg-ink-sub">이번 주</h2>
            <span className="text-lg-xs text-lg-ink-faint">가까운 순</span>
          </div>
          <HScroll>
            {upcomingClasses.map(({ group, caption }) => (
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
