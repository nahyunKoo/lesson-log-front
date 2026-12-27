import { Link } from 'react-router-dom'

import type { LessonSummary } from '../../types/lesson'
import { getLessonPath } from '../../utils/lessonPath'
import { getLessonStatus, getStatusLabel, isOverdue } from '../../utils/lessonSummary'
import { CharacterFace } from '../character/CharacterFace'

const MAX_FACES = 5

interface LessonRowProps {
  lesson: LessonSummary
  now: Date
}

export function LessonRow({ lesson, now }: LessonRowProps) {
  const { groupName, startTime, isExtra, progress, students, classDate } = lesson
  const isDone = getLessonStatus(lesson, now) === 'done'
  const finished = students.filter(({ result }) => isDone && result === 'done')

  return (
    <Link
      to={getLessonPath(lesson)}
      state={{ from: `/journal?date=${classDate}` }}
      className="flex min-h-18 items-start gap-2 border-b border-ui-line px-5 py-3 active:bg-ui-press"
    >
      {startTime && (
        <time className="w-12 shrink-0 text-ui-body text-ui-ink-sub tabular-nums">{startTime}</time>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          <span className="truncate text-ui-control font-semibold">{groupName}</span>
          {isExtra && (
            <span className="shrink-0 text-ui-note font-semibold text-ui-accent">보강</span>
          )}
        </span>
        <span className="block truncate text-ui-note text-ui-ink-sub">
          {progress || `학생 ${students.length}명`}
        </span>
      </span>
      <span
        className={`flex shrink-0 flex-col items-end text-ui-note ${
          isOverdue(lesson, now) ? 'font-bold text-ui-late' : 'text-ui-ink-sub'
        }`}
      >
        {finished.length > 0 ? `숙제 다 함 ${finished.length}명` : getStatusLabel(lesson, now)}
        <span className="flex pl-3.5">
          {finished.slice(0, MAX_FACES).map(({ id }) => (
            <CharacterFace key={id} studentId={id} className="-my-1 -ml-3.5" />
          ))}
        </span>
      </span>
    </Link>
  )
}
