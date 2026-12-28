import type { LessonSummary } from '../../types/lesson'

interface OffLessonRowProps {
  lesson: LessonSummary
  onOpen: () => void
}

export function OffLessonRow({ lesson, onOpen }: OffLessonRowProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-13 w-full items-start gap-2 border-b border-ui-line px-5 py-3 text-left text-ui-ink-sub active:bg-ui-press"
    >
      {lesson.startTime && (
        <time className="w-12 shrink-0 text-ui-body tabular-nums">{lesson.startTime}</time>
      )}
      <span className="min-w-0 flex-1 truncate text-ui-control font-medium">
        {lesson.groupName}
      </span>
      <span className="shrink-0 text-ui-note">휴강</span>
    </button>
  )
}
