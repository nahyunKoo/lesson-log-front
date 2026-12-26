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
      <div className="flex items-center gap-2 px-4 py-3.5" onClick={onToggleExpand}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-headline font-semibold text-heading">
            {student.name.trim() || '이름 없음'}
          </p>
          <p className="mt-0.5 truncate text-footnote text-foreground-secondary">
            {formatStudentSummary(student)}
          </p>
        </div>

        <button
          type="button"
          aria-label="학생 삭제"
          onClick={(event) => {
            event.stopPropagation()
            onDelete()
          }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-foreground-secondary"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <ChevronRightIcon
          className={`h-4 w-4 shrink-0 text-foreground-secondary ${isExpanded ? 'rotate-90' : ''}`}
        />
      </div>

      {isExpanded && <StudentFields student={student} onChange={onChange} />}
    </div>
  )
}
