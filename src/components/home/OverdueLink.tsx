import { Link } from 'react-router-dom'

import type { LessonSummary } from '../../types/lesson'
import { formatMonthDay, parseDateParam } from '../../utils/weekRange'
import { ChevronRightIcon } from '../common/icons'

interface OverdueLinkProps {
  lessons: LessonSummary[]
}

export function OverdueLink({ lessons }: OverdueLinkProps) {
  const [oldest, ...others] = lessons
  const date = oldest && parseDateParam(oldest.classDate)
  if (!oldest || !date) return null

  return (
    <Link
      to={`/journal?date=${oldest.classDate}`}
      className="flex min-h-13 shrink-0 items-center gap-2.5 bg-ui-late-wash pr-3.5 pl-5 text-ui-body text-ui-late active:brightness-95"
    >
      <span className="shrink-0 font-bold">밀린 일지</span>
      <span className="min-w-0 flex-1 truncate text-ui-ink">
        {oldest.groupName}, {formatMonthDay(date)}
        {others.length > 0 && ` 외 ${others.length}개`}
      </span>
      <ChevronRightIcon className="h-5 w-5 shrink-0" />
    </Link>
  )
}
