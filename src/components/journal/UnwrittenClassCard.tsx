import { ClassFlower } from '../flower/ClassFlower'
import { Card } from '../layout/Card'
import { Chip } from '../layout/Chip'
import { WriteJournalLink } from './WriteJournalLink'
import type { FlowerState } from '../../types/flower'
import type { Group } from '../../types/group'
import { toDateParam } from '../../utils/weekRange'

interface UnwrittenClassCardProps {
  group: Group
  date: Date
  // 'sprout' → 미래 수업(버튼 없음, "예정" 칩). 'bud' / 'missed' → 작성 전 카드
  // (WriteJournalLink로 그 날짜의 일지 쓰기).
  state: FlowerState
}

// design-spec.md 5-4 ②: 작성 전 카드(bud/missed) · 미래 수업(sprout) — Card lg,
// [봉오리/새싹 56px] + "반 · 학생" 13/700 + 시작 시간 38/800 + "~ 끝 시간" 13.
export function UnwrittenClassCard({ group, date, state }: UnwrittenClassCardProps) {
  const color = group.color ?? 'lav'
  const schedule = group.schedule
  const studentNames = group.students.map((student) => student.name).join(', ')
  const label = studentNames ? `${group.name} · ${studentNames}` : group.name

  return (
    <Card size="lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center">
            <ClassFlower color={color} state={state} size={56} />
          </div>
          <div className="flex flex-col gap-0.5 pt-0.5">
            <span className="text-lg-sm font-bold text-lg-ink-faint">{label}</span>
            {schedule && (
              <>
                <span className="text-lg-xl font-extrabold leading-none tracking-tighter text-lg-ink">
                  {schedule.startTime}
                </span>
                <span className="text-lg-sm text-lg-ink-faint">~ {schedule.endTime}</span>
              </>
            )}
          </div>
        </div>
        {state === 'sprout' && (
          <Chip dotColor="var(--color-lg-dot-upcoming)">예정</Chip>
        )}
      </div>

      {state !== 'sprout' && (
        <WriteJournalLink to={`/write/${group.id}?date=${toDateParam(date)}`} />
      )}
    </Card>
  )
}
