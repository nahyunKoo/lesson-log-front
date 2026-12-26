import { Link } from 'react-router-dom'
import { ClassFlower } from '../flower/ClassFlower'
import { getGroup } from '../../storage/groupStorage'
import { getJournalStudentNames } from '../../utils/journalDisplay'
import type { RecentJournalItem } from '../../utils/journalList'
import { formatHistoryDateParts, toDateParam } from '../../utils/weekRange'
import { ChevronRightIcon } from '../common/icons'

interface RecentJournalRowProps {
  item: RecentJournalItem
  isLast: boolean
}

export function RecentJournalRow({ item, isLast }: RecentJournalRowProps) {
  const { date } = item
  const { date: dateLabel, weekday } = formatHistoryDateParts(date)
  const rowClassName = `flex h-[54px] items-center gap-2.5 ${isLast ? '' : 'border-b'}`
  const rowStyle = isLast ? undefined : { borderColor: 'var(--color-lg-divider-list)' }

  if (item.kind === 'written') {
    const { journal } = item
    const group = getGroup(journal.groupId)
    const color = group?.color ?? 'lav'
    const studentNames = getJournalStudentNames(journal, group)

    return (
      <Link to={`/journal/${journal.id}`} className={rowClassName} style={rowStyle}>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center">
          <ClassFlower color={color} state="bloom" size={26} />
        </div>
        <span className="w-[52px] shrink-0 text-lg-sm font-bold text-lg-ink-faint">
          {dateLabel} {weekday}
        </span>
        <span className="shrink-0 text-callout font-bold text-lg-ink">{journal.groupName}</span>
        <span className="min-w-0 flex-1 truncate text-lg-sm text-lg-ink-faint">
          {studentNames}
        </span>
        <ChevronRightIcon className="h-4 w-4 shrink-0 text-lg-ink-disabled" />
      </Link>
    )
  }

  const { group } = item
  const color = group.color ?? 'lav'
  const studentNames = group.students.map((student) => student.name).join(', ')

  return (
    <div className={rowClassName} style={rowStyle}>
      <div className="flex h-7 w-7 shrink-0 items-center justify-center">
        <ClassFlower color={color} state="missed" size={26} />
      </div>
      <span className="w-[52px] shrink-0 text-lg-sm font-bold text-lg-ink-faint">
        {dateLabel} {weekday}
      </span>
      <span className="shrink-0 text-callout font-bold text-lg-ink">{group.name}</span>
      <span className="min-w-0 flex-1 truncate text-lg-sm text-lg-ink-faint">{studentNames}</span>
      <Link
        to={`/write/${group.id}?date=${toDateParam(date)}`}
        className="shrink-0 text-lg-xs font-bold"
        style={{ color: 'var(--color-lg-action)' }}
      >
        지난 일지 쓰기
      </Link>
    </div>
  )
}
