import { Link } from 'react-router-dom'

import type { LessonSummary } from '../../types/lesson'
import { getCalendar } from '../../utils/backPath'
import { getLessonPath } from '../../utils/lessonPath'
import {
  getLessonStatus,
  getPresentStudents,
  getStatusLabel,
  isOverdue,
} from '../../utils/lessonSummary'
import { CharacterFaces } from '../character/CharacterFaces'
import { LessonName } from '../common/LessonName'

const MAX_FACES = 8

interface LessonRowProps {
  lesson: LessonSummary
  now: Date
}

export function LessonRow({ lesson, now }: LessonRowProps) {
  const { startTime, progress, students, classDate } = lesson
  const isDone = getLessonStatus(lesson, now) === 'done'
  const finished = students.filter(({ result }) => isDone && result === 'done')

  return (
    <Link
      to={getLessonPath(lesson)}
      state={{ back: getCalendar(classDate) }}
      className="flex min-h-18 items-start gap-2 border-b border-ui-line px-5 py-3 active:bg-ui-press"
    >
      {startTime && (
        <time className="w-12 shrink-0 text-ui-body text-ui-ink-sub tabular-nums">{startTime}</time>
      )}
      <span className="min-w-0 flex-1">
        <LessonName lesson={lesson} />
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
        <CharacterFaces students={getPresentStudents(lesson)} max={MAX_FACES} />
      </span>
    </Link>
  )
}
