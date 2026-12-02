import { Link } from 'react-router-dom'
import { cardClassName } from '../common/cardStyles'
import { statusChipClassName } from '../common/statusChipStyles'
import type { Group, GroupSchedule, Weekday } from '../../types/group'
import {
  getDaysUntilWeekday,
  getTodayWeekday,
  WEEKDAY_FULL_LABEL_BY_VALUE,
  WEEKDAY_LABEL_BY_VALUE,
  WEEKDAY_ORDER,
} from '../../utils/scheduleOptions'

interface GroupCardProps {
  group: Group
}

interface NextScheduleBadge {
  label: string
  isToday: boolean
}

interface ScheduleParts {
  days: string
  time: string
}

function formatScheduleParts(schedule: GroupSchedule | undefined): ScheduleParts | null {
  if (!schedule) return null

  const dayLabels = WEEKDAY_ORDER.filter((day) => schedule.days.includes(day)).map(
    (day) => WEEKDAY_LABEL_BY_VALUE[day],
  )

  return {
    days: dayLabels.join(' · '),
    time: `${schedule.startTime} – ${schedule.endTime}`,
  }
}

// The soonest upcoming day the group meets, labeled relative to today
// (오늘/내일/{요일}요일) and paired with its start time.
function getNextScheduleBadge(schedule: GroupSchedule | undefined): NextScheduleBadge | null {
  if (!schedule || schedule.days.length === 0) return null

  const today = getTodayWeekday()
  let closestDay: Weekday = schedule.days[0]
  let minDaysUntil = 7

  for (const day of schedule.days) {
    const daysUntil = getDaysUntilWeekday(day, today)
    if (daysUntil < minDaysUntil) {
      minDaysUntil = daysUntil
      closestDay = day
    }
  }

  const dayLabel =
    minDaysUntil === 0
      ? '오늘'
      : minDaysUntil === 1
        ? '내일'
        : WEEKDAY_FULL_LABEL_BY_VALUE[closestDay]

  return { label: `${dayLabel} ${schedule.startTime}`, isToday: minDaysUntil === 0 }
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </svg>
  )
}

const MAX_VISIBLE_AVATARS = 3

function AvatarCircle({ name }: { name: string }) {
  const initial = name.trim().charAt(0) || '?'

  return (
    <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-tint-strong text-caption font-bold text-accent-text ring-2 ring-card">
      {initial}
    </span>
  )
}

function GroupCard({ group }: GroupCardProps) {
  const scheduleParts = formatScheduleParts(group.schedule)
  const nextSchedule = getNextScheduleBadge(group.schedule)
  const isToday = nextSchedule?.isToday ?? false
  const visibleStudents = group.students.slice(0, MAX_VISIBLE_AVATARS)

  return (
    <Link to={`/group/${group.id}`} aria-label={`${group.name} 상세 보기`} className={cardClassName(isToday)}>
      <div className="flex items-center justify-between gap-2">
        {nextSchedule ? (
          <span className={statusChipClassName(isToday ? 'accent' : 'neutral')}>
            {nextSchedule.label}
          </span>
        ) : (
          <span />
        )}
        <svg
          className="h-4 w-4 shrink-0 text-text-faint"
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
      </div>

      <h2 className="truncate text-card-title font-bold text-text">{group.name}</h2>

      {scheduleParts && (
        <div className="flex items-center gap-1.5 text-callout text-text-muted">
          <CalendarIcon className="h-[15px] w-[15px] shrink-0" />
          <span className="truncate">{scheduleParts.days}</span>
          <span className="text-text-faint">|</span>
          <span className="truncate">{scheduleParts.time}</span>
        </div>
      )}

      <div
        className={`flex items-center justify-between gap-2 rounded-inner px-3 py-2.5 ${
          isToday ? 'bg-white/70' : 'bg-bg'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <div className="flex shrink-0 -space-x-2">
            {visibleStudents.map((student) => (
              <AvatarCircle key={student.id} name={student.name} />
            ))}
          </div>
          <span className="truncate text-callout font-medium text-text-sub">
            {group.students.map((student) => student.name).join(', ')}
          </span>
        </div>
        <span
          className={`shrink-0 text-footnote font-semibold ${
            isToday ? 'text-accent-text' : 'text-text-muted'
          }`}
        >
          {group.students.length}명
        </span>
      </div>
    </Link>
  )
}

export default GroupCard
