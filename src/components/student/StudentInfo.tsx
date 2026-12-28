import type { ReactNode } from 'react'

import type { Student } from '../../types/group'
import { formatGrade } from '../../utils/studentGrade'

const SEMESTER_LABELS = { first: '1학기', second: '2학기' }

interface StudentInfoProps {
  student: Student
  groupNames: string
  connection: ReactNode
}

export function StudentInfo({ student, groupNames, connection }: StudentInfoProps) {
  const facts = [
    { label: '학년', value: `${formatGrade(student)} ${SEMESTER_LABELS[student.semester]}` },
    { label: '반', value: groupNames },
    { label: '교재', value: student.textbooks.join(', ') || '아직 없음' },
    { label: '학생 앱', value: connection },
  ]

  return (
    <dl className="px-5 py-1.5 text-ui-body">
      {facts.map(({ label, value }) => (
        <div key={label} className="flex min-h-11 items-center">
          <dt className="w-15 shrink-0 text-ui-ink-sub">{label}</dt>
          <dd className="min-w-0 flex-1">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
