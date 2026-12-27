import type { Weekday } from '../../types/group'
import { isTimeRangeInvalid } from '../../utils/groupForm'
import { inputClassName } from '../../utils/inputStyles'
import { WEEKDAY_OPTIONS } from '../../utils/scheduleOptions'
import { MultiChipGroup } from './MultiChipGroup'

interface GroupScheduleFieldsProps {
  days: Weekday[]
  startTime: string
  endTime: string
  onChangeDays: (days: Weekday[]) => void
  onChangeStartTime: (time: string) => void
  onChangeEndTime: (time: string) => void
}

export function GroupScheduleFields({
  days,
  startTime,
  endTime,
  onChangeDays,
  onChangeStartTime,
  onChangeEndTime,
}: GroupScheduleFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="mb-1.5 text-footnote text-foreground-secondary">수업 요일</p>
        <MultiChipGroup options={WEEKDAY_OPTIONS} value={days} onChange={onChangeDays} />
      </div>

      <div>
        <p className="mb-1.5 text-footnote text-foreground-secondary">수업 시간</p>
        <div className="flex items-center gap-2">
          <input
            type="time"
            value={startTime}
            onChange={(event) => onChangeStartTime(event.target.value)}
            className={`${inputClassName} flex-1`}
          />
          <span className="text-body text-foreground-secondary">~</span>
          <input
            type="time"
            value={endTime}
            onChange={(event) => onChangeEndTime(event.target.value)}
            className={`${inputClassName} flex-1`}
          />
        </div>
        {isTimeRangeInvalid(startTime, endTime) && (
          <p className="mt-1.5 text-footnote text-foreground-secondary">
            종료 시간은 시작 시간보다 늦어야 합니다.
          </p>
        )}
      </div>
    </div>
  )
}
