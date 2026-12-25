import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import CalendarFlower from '../flower/CalendarFlower'
import Card from '../layout/Card'
import { getDayFlowerColors } from '../../utils/flowerState'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import { formatFullDateWithWeekday, getWeekDays, isSameDay, WEEKDAY_LABELS } from '../../utils/weekRange'
import type { Group } from '../../types/group'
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
  const [cardTop, setCardTop] = useState(0)
  const rowRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  // 팝오버가 fixed로 document.body에 portal되므로, 띠 바로 아래에 보이도록
  // 열릴 때(+ 리사이즈/스크롤 시) 띠의 실제 화면 좌표를 다시 재서 top을 맞춘다.
  useLayoutEffect(() => {
    if (!isPickerOpen) return

    function updatePosition() {
      if (!rowRef.current) return
      setCardTop(rowRef.current.getBoundingClientRect().bottom + 8)
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isPickerOpen])

  useEffect(() => {
    if (!isPickerOpen) return

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (rowRef.current?.contains(target)) return
      if (popoverRef.current?.contains(target)) return
      setIsPickerOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isPickerOpen])

  return (
    <div>
      <div ref={rowRef} className="relative mb-1.5">
        <div className="flex items-center justify-between px-3.5">
          <button
            type="button"
            onClick={onPrevWeek}
            aria-label="이전 주"
            className="flex h-9 w-9 shrink-0 items-center justify-center text-lg-ink-muted"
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

          <button
            type="button"
            onClick={() => setIsPickerOpen((open) => !open)}
            aria-expanded={isPickerOpen}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[14px] font-extrabold text-lg-ink-sub ${
              isPickerOpen ? 'bg-lg-glass-soft' : ''
            }`}
          >
            {weekStart.getFullYear()}년 {weekStart.getMonth() + 1}월
            <svg
              className={`h-3 w-3 text-lg-ink-muted transition-transform ${isPickerOpen ? 'rotate-180' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onNextWeek}
            aria-label="다음 주"
            className="flex h-9 w-9 shrink-0 items-center justify-center text-lg-ink-muted"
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
      </div>

      {isPickerOpen &&
        createPortal(
          <>
            <div
              aria-hidden="true"
              onClick={() => setIsPickerOpen(false)}
              className="fixed inset-0 z-40 bg-lg-scrim"
            />
            <MonthPickerPopover
              rootRef={popoverRef}
              style={{
                position: 'fixed',
                top: cardTop,
                left: 'var(--spacing-lg-screen-x)',
                right: 'var(--spacing-lg-screen-x)',
                maxHeight: `calc(100vh - ${cardTop}px - var(--spacing-lg-bottom-safe) - 16px)`,
                zIndex: 50,
              }}
              initialDate={selectedDate}
              groups={groups}
              journals={journals}
              onSelectDate={(date) => {
                onJumpToDate(date)
                setIsPickerOpen(false)
              }}
            />
          </>,
          document.body,
        )}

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
