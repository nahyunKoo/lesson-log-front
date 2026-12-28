import { type ReactNode, useEffect, useRef } from 'react'

import type { Student } from '../../types/group'
import { formatGrade } from '../../utils/studentGrade'
import { CharacterFace } from '../character/CharacterFace'

interface StudentRowProps {
  student: Student
  note?: string
  isSelected?: boolean
  isScrolledTo?: boolean
  children?: ReactNode
  onClick: () => void
}

export function StudentRow({
  student,
  note = student.textbooks.join(', ') || formatGrade(student),
  isSelected,
  isScrolledTo = false,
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
      <CharacterFace character={student} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-ui-control font-semibold">{student.name}</span>
        <span className="block truncate text-ui-note text-ui-ink-sub">{note}</span>
      </span>
      {children}
    </button>
  )
}
