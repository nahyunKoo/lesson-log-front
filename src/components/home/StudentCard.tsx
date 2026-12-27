import type { DraftStudent } from '../../types/group'
import { formatStudentSummary } from '../../utils/formatStudentSummary'
import { ChevronRightIcon, CloseIcon } from '../common/icons'
import { StudentFields } from './StudentFields'

interface StudentCardProps {
  student: DraftStudent
  isExpanded: boolean
  onToggleExpand: () => void
  onChange: (student: DraftStudent) => void
  onDelete: () => void
}

export function StudentCard({
  student,
  isExpanded,
  onToggleExpand,
  onChange,
  onDelete,
}: StudentCardProps) {
  return (
    <div className="rounded-card border border-divider bg-surface">
      <div className="flex items-center pr-2">
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={onToggleExpand}
          className="flex min-w-0 flex-1 items-center gap-2 py-3.5 pr-2 pl-4 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-headline font-semibold text-heading">
              {student.name.trim() || '이름 없음'}
            </span>
            <span className="mt-0.5 block truncate text-footnote text-foreground-secondary">
              {formatStudentSummary(student)}
            </span>
          </span>
          <ChevronRightIcon
            className={`h-4 w-4 shrink-0 text-foreground-secondary ${isExpanded ? 'rotate-90' : ''}`}
          />
        </button>
        <button
          type="button"
          aria-label="학생 삭제"
          onClick={onDelete}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-foreground-secondary"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      {isExpanded && <StudentFields student={student} onChange={onChange} />}
    </div>
  )
}
