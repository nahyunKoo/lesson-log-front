import type { Student } from '../../types/group'
import { formatStudentSummary } from '../../utils/formatStudentSummary'

interface StudentInfoRowProps {
  student: Student
}

function StudentInfoRow({ student }: StudentInfoRowProps) {
  return (
    <div className="rounded-card border border-divider bg-surface px-4 py-3.5">
      <p className="text-headline font-semibold text-foreground">{student.name}</p>
      <p className="mt-0.5 text-footnote text-foreground-secondary">{formatStudentSummary(student)}</p>
    </div>
  )
}

export default StudentInfoRow
