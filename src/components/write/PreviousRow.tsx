import type { HomeworkResult, LessonStudent } from '../../types/lesson'
import {
  formatHomework,
  hasPreviousHomework,
  HOMEWORK_RESULT_LABELS,
} from '../../utils/lessonEntry'
import { CheckIcon } from '../common/icons'
import { RESULT_GRID_CLASS } from './resultGrid'

interface PreviousRowProps {
  student: LessonStudent
  results: HomeworkResult[]
  onChange: (result: HomeworkResult | null) => void
}

export function PreviousRow({ student, results, onChange }: PreviousRowProps) {
  const { name, previous, entry } = student
  const hasHomework = hasPreviousHomework(student)

  return (
    <li className={`${RESULT_GRID_CLASS} min-h-15 border-b border-ui-line`}>
      <div className="min-w-0 py-2 pr-1.5 pl-5">
        <p className="text-ui-control font-semibold wrap-anywhere">{name}</p>
        <p className="text-ui-note text-ui-ink-sub wrap-anywhere">
          {hasHomework ? formatHomework(previous?.homework ?? []) : '지난 숙제 없음'}
        </p>
      </div>
      {results.map((result) =>
        hasHomework || result === 'absent' ? (
          <button
            key={result}
            type="button"
            aria-label={`${name} ${HOMEWORK_RESULT_LABELS[result]}`}
            aria-pressed={entry.previousResult === result}
            onClick={() => onChange(entry.previousResult === result ? null : result)}
            className="group flex h-13 items-center justify-center"
          >
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full border-[1.5px] border-ui-ink-sub/60 text-transparent group-active:border-ui-accent group-active:bg-ui-accent-wash group-aria-pressed:border-ui-accent group-aria-pressed:bg-ui-accent group-aria-pressed:text-white">
              <CheckIcon className="h-4 w-4" strokeWidth={2.6} />
            </span>
          </button>
        ) : (
          <span key={result} />
        ),
      )}
    </li>
  )
}
