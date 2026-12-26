import type { HomeworkResult, LessonStudent } from '../../types/lesson'
import { formatHomework, HOMEWORK_RESULT_OPTIONS } from '../../utils/lessonEntry'
import { formatMonthDay, parseDateParam } from '../../utils/weekRange'
import { ChoiceGroup } from '../common/ChoiceGroup'

interface PreviousHomeworkProps {
  student: LessonStudent
  onChange: (result: HomeworkResult) => void
}

function getDescription(previous: LessonStudent['previous']): string {
  const classDate = parseDateParam(previous?.classDate ?? null)
  if (!previous || !classDate) return ''
  return `${formatMonthDay(classDate)} · ${formatHomework(previous.homework)}`
}

export function PreviousHomework({ student, onChange }: PreviousHomeworkProps) {
  return (
    <section>
      <h2 className="text-ui-section font-bold">지난 숙제</h2>
      <p className="mt-0.5 mb-2 text-ui-body break-keep text-ui-ink-sub">
        {getDescription(student.previous)}
      </p>
      <ChoiceGroup
        label="지난 숙제"
        options={HOMEWORK_RESULT_OPTIONS}
        value={student.entry.previousResult}
        onChange={onChange}
      />
    </section>
  )
}
