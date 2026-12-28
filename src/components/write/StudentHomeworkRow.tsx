import type { LessonStudent } from '../../types/lesson'
import { formatHomework, HOMEWORK_RESULT_LABELS, isItemInvalid } from '../../utils/lessonEntry'
import { ChevronRightIcon } from '../common/icons'

interface StudentHomeworkRowProps {
  student: LessonStudent
  classProgress: string
  onOpen: () => void
}

export function StudentHomeworkRow({ student, classProgress, onOpen }: StudentHomeworkRowProps) {
  const { name, entry } = student
  const { previousResult, progress, homework } = entry
  const notes = [
    (previousResult === 'partial' || previousResult === 'not-done') &&
      `지난 숙제 ${HOMEWORK_RESULT_LABELS[previousResult]}`,
    progress !== classProgress && (progress || '진도 없음'),
  ].filter(Boolean)

  return (
    <li className="border-b border-ui-line">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-13.5 w-full items-center gap-2 py-1.5 pr-3.5 pl-5 text-left active:bg-ui-press"
      >
        <span className="min-w-18 flex-1">
          <span className="block text-ui-control font-semibold wrap-anywhere">{name}</span>
          {notes.length > 0 && (
            <span className="block text-ui-note text-ui-ink-sub">{notes.join(', ')}</span>
          )}
        </span>
        <span className="max-w-3/5 text-right text-ui-body tabular-nums">
          {homework.length === 0 && <span className="text-ui-ink-sub">숙제 없음</span>}
          {homework.map((item) => (
            <span
              key={item.id}
              className={`block wrap-anywhere ${isItemInvalid(item) ? 'text-ui-danger' : ''}`}
            >
              {isItemInvalid(item) ? `${item.title} 쪽 확인` : formatHomework([item])}
            </span>
          ))}
        </span>
        <ChevronRightIcon className="h-[18px] w-[18px] shrink-0 text-ui-ink-sub" />
      </button>
    </li>
  )
}
