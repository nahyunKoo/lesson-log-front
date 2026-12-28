import type { Student } from '../../types/group'
import { CharacterFace } from '../character/CharacterFace'

interface StudentSummaryProps {
  student: Student
  note: string
}

export function StudentSummary({ student, note }: StudentSummaryProps) {
  return (
    <>
      <CharacterFace character={student} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-ui-control font-semibold">{student.name}</span>
        <span className="block truncate text-ui-note text-ui-ink-sub">{note}</span>
      </span>
    </>
  )
}
