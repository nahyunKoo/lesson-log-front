import type { Student } from '../../types/group'
import { formatGrade } from '../../utils/studentGrade'

const SEMESTER_LABELS = { first: '1학기', second: '2학기' }

interface StudentInfoProps {
  student: Student
  groupNames: string
}

export function StudentInfo({ student, groupNames }: StudentInfoProps) {
  const facts = [
    { label: '학년', value: `${formatGrade(student)} ${SEMESTER_LABELS[student.semester]}` },
    { label: '반', value: groupNames },
    { label: '교재', value: student.textbooks.join(', ') || '아직 없음' },
  ]

  return (
    <dl className="px-5 py-1.5 text-ui-body">
      {facts.map(({ label, value }) => (
        <div key={label} className="flex min-h-11 items-center">
          <dt className="w-15 shrink-0 text-ui-ink-sub">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
