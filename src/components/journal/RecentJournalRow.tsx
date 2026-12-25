import { Link } from 'react-router-dom'
import ClassFlower from '../flower/ClassFlower'
import { getGroup } from '../../storage/groupStorage'
import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'
import { getJournalStudentNames } from '../../utils/journalDisplay'
import { formatHistoryDateParts, toDateParam } from '../../utils/weekRange'

// 쓴 일지(그 날짜의 journal)와 놓친 수업(그 날짜에 수업은 있었지만 아직 못 쓴 그룹)을
// 날짜 내림차순으로 섞어 보여주는 "지난 기록" 목록의 한 줄.
export type RecentJournalItem =
  | { kind: 'written'; date: Date; journal: Journal }
  | { kind: 'missed'; date: Date; group: Group }

interface RecentJournalRowProps {
  item: RecentJournalItem
  isLast: boolean
}

function ChevronIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-lg-ink-disabled"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

// design-spec.md 5-4 ③: 지난 기록 목록 — 줄 높이 54, 목록 구분선.
// 쓴 일지: [핀 꽃] + 날짜(폭 52) + 반 이름 + 학생 + "›". 놓친 일지: [바랜 봉오리] + …
// + "지난 일지 쓰기"(그 날짜로 일지 쓰기).
function RecentJournalRow({ item, isLast }: RecentJournalRowProps) {
  const { date } = item
  const { date: dateLabel, weekday } = formatHistoryDateParts(date)
  const rowClassName = `flex h-[54px] items-center gap-2.5 ${isLast ? '' : 'border-b'}`
  const rowStyle = isLast ? undefined : { borderColor: 'var(--color-lg-divider-list)' }

  if (item.kind === 'written') {
    const { journal } = item
    const group = getGroup(journal.groupId)
    const color = group?.color ?? 'lav'
    const studentNames = getJournalStudentNames(journal)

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
        <ChevronIcon />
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

export default RecentJournalRow
