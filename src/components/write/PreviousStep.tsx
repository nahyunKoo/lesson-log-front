import type { HomeworkResult, LessonEntry, LessonStudent } from '../../types/lesson'
import { HOMEWORK_RESULT_LABELS } from '../../utils/lessonEntry'
import { PreviousRow } from './PreviousRow'
import { RESULT_GRID_CLASS } from './resultGrid'

const RESULTS: HomeworkResult[] = ['done', 'partial', 'not-done', 'absent']

interface PreviousStepProps {
  students: LessonStudent[]
  onChange: (entries: LessonEntry[]) => void
}

export function PreviousStep({ students, onChange }: PreviousStepProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`${RESULT_GRID_CLASS} sticky top-0 z-10 h-9 border-b border-ui-line bg-white text-center text-ui-note text-ui-ink-sub`}
      >
        <span />
        {RESULTS.map((result) => (
          <span key={result}>{HOMEWORK_RESULT_LABELS[result]}</span>
        ))}
      </div>
      <ul>
        {students.map((student) => (
          <PreviousRow
            key={student.id}
            student={student}
            results={RESULTS}
            onChange={(previousResult) => onChange([{ ...student.entry, previousResult }])}
          />
        ))}
      </ul>
    </>
  )
}
