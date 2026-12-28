import { type ReactNode, useEffect, useRef } from 'react'

import type { StudentProfile } from '../../types/group'
import { StudentSummary } from './StudentSummary'

interface StudentRowProps {
  student: StudentProfile
  note: string
  isSelected: boolean
  isScrolledTo: boolean
  children: ReactNode
  onClick: () => void
}

export function StudentRow({
  student,
  note,
  isSelected,
  isScrolledTo,
  children,
  onClick,
}: StudentRowProps) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isScrolledTo) ref.current?.scrollIntoView({ block: 'center' })
  }, [isScrolledTo])

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className="group flex min-h-15 w-full items-center gap-2.5 px-5 py-2 text-left active:bg-ui-press"
    >
      <StudentSummary student={student} note={note} />
      {children}
    </button>
  )
}
