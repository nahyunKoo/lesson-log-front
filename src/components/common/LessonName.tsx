import type { LessonSummary } from '../../types/lesson'

interface LessonNameProps {
  lesson: LessonSummary
}

export function LessonName({ lesson }: LessonNameProps) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="truncate text-ui-control font-semibold">{lesson.groupName}</span>
      {lesson.isExtra && (
        <span className="shrink-0 text-ui-note font-semibold text-ui-accent">보강</span>
      )}
    </span>
  )
}
