import type { LessonSummary } from '../../types/lesson'
import {
  findClash,
  formatLength,
  getLengthOptions,
  getStartOptions,
  toTime,
} from '../../utils/extraLesson'
import { SelectField } from '../common/SelectField'

interface TimeFieldsProps {
  start: number
  length: number
  otherLessons: LessonSummary[]
  onChange: (time: { start: number; length: number }) => void
}

export function TimeFields({ start, length, otherLessons, onChange }: TimeFieldsProps) {
  const clash = findClash(otherLessons, { start, length })

  const handleStart = (nextStart: number) => {
    const longest = getLengthOptions(nextStart, length).at(-1) ?? length
    onChange({ start: nextStart, length: Math.min(length, longest) })
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <SelectField
          label="시작"
          value={String(start)}
          options={getStartOptions(start).map((value) => ({
            value: String(value),
            label: toTime(value),
          }))}
          onChange={(value) => handleStart(Number(value))}
        />
        <SelectField
          label="수업 길이"
          value={String(length)}
          options={getLengthOptions(start, length).map((value) => ({
            value: String(value),
            label: formatLength(value),
          }))}
          onChange={(value) => onChange({ start, length: Number(value) })}
        />
      </div>
      <p
        aria-live="polite"
        className={`mt-2 text-ui-note ${clash ? 'font-semibold text-ui-late' : 'text-ui-ink-sub'}`}
      >
        {toTime(start + length)}에 끝나요
        {clash && `. ${clash.groupName} 수업과 겹쳐요`}
      </p>
    </div>
  )
}
