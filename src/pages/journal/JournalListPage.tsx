import { useSearchParams } from 'react-router-dom'

import { AddLink } from '../../components/common/AddLink'
import { Button } from '../../components/common/Button'
import { StateMessage } from '../../components/common/StateMessage'
import { LessonRow } from '../../components/journal/LessonRow'
import { MonthGrid } from '../../components/journal/MonthGrid'
import { MonthHeader } from '../../components/journal/MonthHeader'
import { getCalendar } from '../../utils/backPath'
import { getLessonKey } from '../../utils/lessonSummary'
import {
  formatFullDateWithWeekday,
  getMonthDays,
  isSameDay,
  parseDateParam,
  startOfDay,
  toDateParam,
} from '../../utils/weekRange'
import { NoticeToast } from '../NoticeToast'
import { useLessonList } from '../useLessonList'
import { OffLesson } from './OffLesson'

export function JournalListPage() {
  const now = new Date()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedDate = parseDateParam(searchParams.get('date')) ?? startOfDay(now)
  const classDate = toDateParam(selectedDate)

  const days = getMonthDays(selectedDate)
  const {
    lessons = [],
    isError,
    reload,
  } = useLessonList({
    from: toDateParam(days[0] ?? selectedDate),
    to: toDateParam(days.at(-1) ?? selectedDate),
  })
  const dayLessons = lessons.filter((lesson) => lesson.classDate === classDate)

  const selectDate = (date: Date) => setSearchParams({ date: toDateParam(date) }, { replace: true })

  const handleMoveMonth = (months: number) => {
    const first = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + months, 1)
    const isThisMonth =
      first.getFullYear() === now.getFullYear() && first.getMonth() === now.getMonth()
    selectDate(isThisMonth ? now : first)
  }

  return (
    <>
      <MonthHeader
        date={selectedDate}
        isToday={isSameDay(selectedDate, now)}
        onMove={handleMoveMonth}
        onToday={() => selectDate(now)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-ui-bar">
        <div className="border-b-8 border-ui-press px-2.5 pb-2">
          <MonthGrid
            selectedDate={selectedDate}
            lessons={lessons}
            now={now}
            onSelect={selectDate}
          />
        </div>
        <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
          <h2 className="text-ui-section font-bold">{formatFullDateWithWeekday(selectedDate)}</h2>
          <AddLink to={`/write?date=${classDate}`} state={{ back: getCalendar(classDate) }}>
            보강 추가
          </AddLink>
        </div>
        {isError ? (
          <StateMessage message="일지를 불러오지 못했어요.">
            <Button variant="text" onClick={reload}>
              다시 시도
            </Button>
          </StateMessage>
        ) : (
          dayLessons.map((lesson) =>
            lesson.isOff ? (
              <OffLesson key={getLessonKey(lesson)} lesson={lesson} />
            ) : (
              <LessonRow key={getLessonKey(lesson)} lesson={lesson} now={now} />
            ),
          )
        )}
        {!isError && dayLessons.length === 0 && (
          <p className="px-5 py-3 text-ui-body text-ui-ink-sub">수업이 없어요</p>
        )}
      </div>
      <NoticeToast />
    </>
  )
}
