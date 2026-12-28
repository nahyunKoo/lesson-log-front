import { Link } from 'react-router-dom'

import type { LessonSummary } from '../../types/lesson'
import type { BackTarget } from '../../utils/backPath'
import { getLessonPath } from '../../utils/lessonPath'
import { getLessonStatus, getStatusLabel, isOverdue } from '../../utils/lessonSummary'
import { parseDateParam } from '../../utils/weekRange'

interface PastLessonRowProps {
  lesson: LessonSummary
  now: Date
  backTo: BackTarget
}

export function PastLessonRow({ lesson, now, backTo }: PastLessonRowProps) {
  const { classDate, progress, note, students, isExtra } = lesson
  const date = parseDateParam(classDate)
  const isDone = getLessonStatus(lesson, now) === 'done'
  const finishedCount = students.filter(({ result }) => isDone && result === 'done').length

  return (
    <Link
      to={getLessonPath(lesson)}
      state={{ back: backTo }}
      className="flex min-h-18 items-start gap-1.5 border-b border-ui-line px-5 py-3 active:bg-ui-press"
    >
      <time
        dateTime={classDate}
        className="w-12 shrink-0 text-ui-body text-ui-ink-sub tabular-nums"
      >
        {date && `${date.getMonth() + 1}/${date.getDate()}`}
      </time>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          <span className="truncate text-ui-control font-semibold">{progress || '진도 없음'}</span>
          {isExtra && (
            <span className="shrink-0 text-ui-note font-semibold text-ui-accent">보강</span>
          )}
        </span>
        <span className="mt-1 block truncate text-ui-note text-ui-ink-sub">
          {note || `학생 ${students.length}명`}
        </span>
      </span>
      <span
        className={`shrink-0 text-ui-note ${
          isOverdue(lesson, now) ? 'font-bold text-ui-late' : 'text-ui-ink-sub'
        }`}
      >
        {finishedCount > 0 && !isOverdue(lesson, now)
          ? `숙제 다 함 ${finishedCount}명`
          : getStatusLabel(lesson, now)}
      </span>
    </Link>
  )
}
