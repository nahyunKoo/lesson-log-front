import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import { AddLink } from '../../components/common/AddLink'
import { Button } from '../../components/common/Button'
import { StateMessage } from '../../components/common/StateMessage'
import { LessonCarousel } from '../../components/home/LessonCarousel'
import { NoLessonToday } from '../../components/home/NoLessonToday'
import { OverdueLink } from '../../components/home/OverdueLink'
import { SelectedLessonCard } from '../../components/home/SelectedLessonCard'
import { TodayLessonRow } from '../../components/home/TodayLessonRow'
import { TabScreen } from '../../components/layout/TabScreen'
import { readAddedLesson } from '../../utils/extraLesson'
import { getLessonKey, isOverdue, pickCurrentLesson } from '../../utils/lessonSummary'
import { addDays, formatFullDateWithWeekday, toDateParam } from '../../utils/weekRange'
import { AddedLessonToast } from '../AddedLessonToast'
import { useLessonList } from '../useLessonList'
import { useNow } from './useNow'

const LOOKBACK_DAYS = 21
const LOOKAHEAD_DAYS = 7

export function HomePage() {
  const location = useLocation()
  const now = useNow()
  const today = toDateParam(now)
  const { lessons, isError, reload } = useLessonList({
    from: toDateParam(addDays(now, -LOOKBACK_DAYS)),
    to: toDateParam(addDays(now, LOOKAHEAD_DAYS)),
  })
  const [pickedKey, setPickedKey] = useState(() => {
    const added = readAddedLesson(location.state)
    return added && getLessonKey(added)
  })

  const todayLessons = lessons?.filter(({ classDate }) => classDate === today) ?? []
  const current = pickCurrentLesson(todayLessons, now)
  const selectedKey = pickedKey ?? (current && getLessonKey(current))
  const selectedIndex = Math.max(
    0,
    todayLessons.findIndex((lesson) => getLessonKey(lesson) === selectedKey),
  )

  const handleSelect = (index: number) => {
    const lesson = todayLessons[index]
    if (lesson) setPickedKey(getLessonKey(lesson))
  }

  return (
    <TabScreen>
      <header className="flex shrink-0 items-baseline gap-2 px-5 pt-3 pb-2.5">
        <h1 className="text-ui-title font-bold">오늘</h1>
        <p className="text-ui-control font-medium text-ui-ink-sub">
          {formatFullDateWithWeekday(now)}
        </p>
      </header>

      {isError && (
        <StateMessage message="수업을 불러오지 못했어요.">
          <Button variant="text" onClick={reload}>
            다시 시도
          </Button>
        </StateMessage>
      )}
      {lessons && (
        <>
          {todayLessons.length > 0 ? (
            <>
              <LessonCarousel
                lessons={todayLessons}
                selectedIndex={selectedIndex}
                onSelect={handleSelect}
              />
              <SelectedLessonCard
                lessons={todayLessons}
                selectedIndex={selectedIndex}
                now={now}
                onSelect={handleSelect}
              />
            </>
          ) : (
            <NoLessonToday nextLesson={lessons.find(({ classDate }) => classDate > today)} />
          )}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-ui-line">
            <OverdueLink lessons={lessons.filter((lesson) => isOverdue(lesson, now))} />
            <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
              <h2 className="text-ui-body font-semibold">오늘 수업</h2>
              <AddLink to={`/write?date=${today}`} state={{ from: '/home' }}>
                보강 추가
              </AddLink>
            </div>
            {todayLessons.map((lesson, index) => (
              <TodayLessonRow
                key={getLessonKey(lesson)}
                lesson={lesson}
                now={now}
                isSelected={index === selectedIndex}
                onSelect={() => handleSelect(index)}
              />
            ))}
          </div>
        </>
      )}
      <AddedLessonToast />
    </TabScreen>
  )
}
