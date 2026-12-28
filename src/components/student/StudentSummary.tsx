import type { ReactNode } from 'react'

import type { StudentProfile } from '../../types/group'
import { CharacterFace } from '../character/CharacterFace'

interface StudentSummaryProps {
  student: StudentProfile
  note: ReactNode
}

export function StudentSummary({ student, note }: StudentSummaryProps) {
  return (
    <>
      <CharacterFace character={student} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-ui-control font-semibold">{student.name}</span>
          <span className="shrink-0 text-ui-body text-ui-ink-sub tabular-nums">
            {student.number}
          </span>
        </span>
        <span className="block truncate text-ui-note text-ui-ink-sub">{note}</span>
      </span>
    </>
  )
}
