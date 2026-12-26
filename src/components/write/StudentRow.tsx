import { Link } from 'react-router-dom'

import type { LessonStudent } from '../../types/lesson'
import { formatHomework, getEntryStatus, getMissingField } from '../../utils/lessonEntry'

interface StudentRowProps {
  student: LessonStudent
  to: string
}

const MISSING_LABELS = {
  previousResult: '지난 숙제 확인',
  progress: '진도 비어 있음',
  homework: '쪽수 확인',
}

function getStatusLabel(student: LessonStudent): string {
  const status = getEntryStatus(student)
  if (status === 'empty') return ''
  if (status === 'absent') return '결석'

  const missing = getMissingField(student)
  return missing ? MISSING_LABELS[missing] : ''
}

export function StudentRow({ student, to }: StudentRowProps) {
  const status = getEntryStatus(student)
  const { progress, homework } = student.entry
  const summary = [progress, formatHomework(homework)].filter(Boolean).join(' · ')

  return (
    <li className="border-b border-ui-line">
      <Link
        to={to}
        className="-mx-2 flex min-h-14 items-center gap-3 rounded-ui px-2 py-2 active:bg-ui-press"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-ui-control font-semibold">{student.name}</span>
          {status === 'written' && (
            <span className="block text-ui-note break-keep text-ui-ink-sub">{summary}</span>
          )}
        </span>
        <span
          className={`shrink-0 text-ui-note ${status === 'writing' ? 'text-ui-accent' : 'text-ui-ink-sub'}`}
        >
          {getStatusLabel(student)}
        </span>
      </Link>
    </li>
  )
}
