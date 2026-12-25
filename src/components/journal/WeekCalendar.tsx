import { useEffect, useRef, useState } from 'react'
import CalendarFlower from '../flower/CalendarFlower'
import Card from '../layout/Card'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import { formatFullDateWithWeekday, getWeekDays, isSameDay, WEEKDAY_LABELS } from '../../utils/weekRange'
import type { Group, GroupColor } from '../../types/group'
import type { Journal } from '../../types/journal'
import MonthPickerPopover from './MonthPickerPopover'

interface WeekCalendarProps {
  weekStart: Date
  selectedDate: Date
  groups: Group[]
  journals: Journal[]
  onSelectDate: (date: Date) => void
  onJumpToDate: (date: Date) => void
  onPrevWeek: () => void
  onNextWeek: () => void
}

// design-spec.md 4-3: 그날 작성 완료된 일지들의 반 색을, 수업 시작 시간 순으로 모은 배열.
function getDayFlowerColors(day: Date, groups: Group[], journals: Journal[]): GroupColor[] {
  return journals
    .filter((journal) => isSameDay(new Date(journal.createdAt), day))
    .map((journal) => ({ group: groups.find((group) => group.id === journal.groupId) }))
    .filter((entry): entry is { group: Group } => Boolean(entry.group))
    .sort((a, b) => (a.group.schedule?.startTime ?? '').localeCompare(b.group.schedule?.startTime ?? ''))
    .map((entry) => entry.group.color ?? 'lav')
}

function hasScheduledClass(day: Date, groups: Group[]): boolean {
  const weekday = getWeekdayOf(day)
  return groups.some((group) => group.schedule?.days.includes(weekday))
}

// design-spec.md 5-4 ①: 주간 캘린더 띠 — Card sm(안쪽 여백만 6px 예외), 7열 그리드.
// 각 칸은 요일 → 꽃 자리(쓴 일지 있으면 꽃, 수업만 있으면 점, 없으면 비움) → 날짜.
// 주 넘기기/월 선택은 명세 5-4가 허용하는 대로 띠 위에 작게 유지(최종 3 이미지에는 없음).
function WeekCalendar({
  weekStart,
  selectedDate,
  groups,
  journals,
  onSelectDate,
  onJumpToDate,
  onPrevWeek,
  onNextWeek,
}: WeekCalendarProps) {
  const days = getWeekDays(weekStart)

  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const pickerContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isPickerOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (
        pickerContainerRef.current &&
        !pickerContainerRef.current.contains(event.target as Node)
      ) {
        setIsPickerOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isPickerOpen])

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={onPrevWeek}
          aria-label="이전 주"
          className="flex h-6 w-6 shrink-0 items-center justify-center text-lg-ink-disabled"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>

        <div ref={pickerContainerRef} className="relative">
          <button
            type="button"
            onClick={() => setIsPickerOpen((open) => !open)}
            aria-expanded={isPickerOpen}
            className="text-lg-xs font-semibold text-lg-ink-faint"
          >
            {weekStart.getFullYear()}년 {weekStart.getMonth() + 1}월
          </button>

          {isPickerOpen && (
            <MonthPickerPopover
              initialDate={selectedDate}
              onSelectDate={(date) => {
                onJumpToDate(date)
                setIsPickerOpen(false)
              }}
            />
          )}
        </div>

        <button
          type="button"
          onClick={onNextWeek}
          aria-label="다음 주"
          className="flex h-6 w-6 shrink-0 items-center justify-center text-lg-ink-disabled"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      <Card size="sm" className="!p-1.5">
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const selected = isSameDay(day, selectedDate)
            const colors = getDayFlowerColors(day, groups, journals)

            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => onSelectDate(day)}
                aria-label={formatFullDateWithWeekday(day)}
                aria-pressed={selected}
                className="flex flex-col items-center gap-1 rounded-lg-cell py-1.5"
                style={
                  selected
                    ? { background: '#fff', boxShadow: '0 8px 16px -8px rgba(150,95,110,.4)' }
                    : undefined
                }
              >
                <span
                  className={`text-lg-xs font-semibold ${selected ? 'text-lg-ink' : 'text-lg-ink-faint'}`}
                >
                  {WEEKDAY_LABELS[index]}
                </span>
                <span className="flex h-7 w-7 items-center justify-center">
                  {colors.length > 0 ? (
                    <CalendarFlower colors={colors} size={28} />
                  ) : (
                    hasScheduledClass(day, groups) && (
                      <span
                        aria-hidden="true"
                        className="h-[5px] w-[5px] rounded-full"
                        style={{ background: 'var(--color-lg-dot-upcoming)' }}
                      />
                    )
                  )}
                </span>
                <span
                  className={`text-lg-sm ${selected ? 'font-extrabold text-lg-ink' : 'font-medium text-lg-ink-faint'}`}
                >
                  {day.getDate()}
                </span>
              </button>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

export default WeekCalendar
