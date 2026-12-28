import type { StudentLesson } from '../../types/lesson'
import { formatHomework, HOMEWORK_RESULT_LABELS } from '../../utils/lessonEntry'
import { parseDateParam } from '../../utils/weekRange'

interface StudentLessonRowProps {
  lesson: StudentLesson
}

export function StudentLessonRow({ lesson }: StudentLessonRowProps) {
  const { classDate, groupName, progress, homework, memo, result } = lesson
  const date = parseDateParam(classDate)
  const isAbsent = result === 'absent'

  return (
    <li className="flex min-h-13 items-center gap-2 border-b border-ui-line px-5 py-1.5 text-ui-body">
      <time dateTime={classDate} className="w-12 shrink-0 text-ui-ink-sub tabular-nums">
        {date && `${date.getMonth() + 1}/${date.getDate()}`}
      </time>
      <span className="min-w-0 flex-1 wrap-anywhere">
        {isAbsent ? groupName : progress}
        {!isAbsent && (
          <span className="block text-ui-note text-ui-ink-sub">
            낸 숙제 {formatHomework(homework) || '없음'}
          </span>
        )}
        {memo && <span className="block text-ui-note text-ui-ink-sub">{memo}</span>}
      </span>
      {result && (
        <span
          className={`shrink-0 font-semibold ${result === 'done' ? 'text-ui-ink' : 'text-ui-late'}`}
        >
          {HOMEWORK_RESULT_LABELS[result]}
        </span>
      )}
    </li>
  )
}
