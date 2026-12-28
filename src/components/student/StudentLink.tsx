import { Link } from 'react-router-dom'

import type { Student } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'
import { StudentSummary } from './StudentSummary'

interface StudentLinkProps {
  student: Student
  note: string
  backTo: BackTarget
}

export function StudentLink({ student, note, backTo }: StudentLinkProps) {
  return (
    <Link
      to={`/group/student/${student.id}`}
      state={{ back: backTo }}
      className="flex min-h-15 items-center gap-2.5 px-5 py-2 active:bg-ui-press"
    >
      <StudentSummary student={student} note={note} />
    </Link>
  )
}
