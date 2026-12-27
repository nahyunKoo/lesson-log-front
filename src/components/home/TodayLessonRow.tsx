import type { LessonSummary } from '../../types/lesson'
import { getLessonStatus, getStatusLabel, isLive } from '../../utils/lessonSummary'
import { CheckIcon } from '../common/icons'
import { LessonName } from '../common/LessonName'

interface TodayLessonRowProps {
  lesson: LessonSummary
  now: Date
  isSelected: boolean
  onSelect: () => void
}

export function TodayLessonRow({ lesson, now, isSelected, onSelect }: TodayLessonRowProps) {
  const isDone = getLessonStatus(lesson, now) === 'done'
  const timeColor = isLive(lesson, now) ? 'font-semibold text-ui-accent-press' : 'text-ui-ink-sub'

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="flex min-h-12 w-full items-center gap-2 px-5 text-left active:bg-ui-press aria-pressed:bg-ui-accent-wash"
    >
      <time className={`w-13 shrink-0 text-ui-body tabular-nums ${timeColor}`}>
        {lesson.startTime}
      </time>
      <span className="min-w-0 flex-1">
        <LessonName lesson={lesson} />
      </span>
      <span className={`flex shrink-0 items-center gap-1 text-ui-note ${timeColor}`}>
        {isDone && <CheckIcon className="h-4 w-4 text-ui-accent" />}
        {getStatusLabel(lesson, now)}
      </span>
    </button>
  )
}
