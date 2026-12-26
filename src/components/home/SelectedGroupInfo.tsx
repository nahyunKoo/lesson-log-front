import { Link } from 'react-router-dom'
import { PencilIcon } from '../journal/WriteJournalLink'
import type { FlowerState } from '../flower/ClassFlower'
import type { Group } from '../../types/group'
import { formatClassTimeStatus } from '../../utils/classTimeStatus'
import { formatStudentNames } from '../../utils/formatStudentNames'
import { toDateParam } from '../../utils/weekRange'

interface SelectedGroupInfoProps {
  group: Group
  state: FlowerState
  now: Date
  today: Date
}

// docs/bouquet-spec.md 7·9: 선택한 반 정보 — 이름 줄(14/700 + chevron, 그룹
// 수정으로 이동), 시간(48/800 + " ~ 19:00" 18/700), 상태 줄(한 화면에 맞추려
// min-height 36, margin-top 2로 줄임; 일지 쓰기는 가운데 정렬 + 연필 왼쪽
// absolute, 간격 8).
function SelectedGroupInfo({ group, state, now, today }: SelectedGroupInfoProps) {
  const schedule = group.schedule
  const studentNames = formatStudentNames(group.students)

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Link
        to={`/group/${group.id}/edit`}
        className="inline-flex items-center gap-1 text-[14px] font-bold text-lg-ink-faint"
      >
        <span>
          {group.name} · {studentNames}
        </span>
        <span className="text-lg-ink-disabled">›</span>
      </Link>

      {schedule && (
        <p className="flex items-baseline gap-1.5">
          <span className="text-[48px] font-extrabold leading-none tracking-tighter text-lg-ink">
            {schedule.startTime}
          </span>
          <span className="text-[18px] font-bold text-lg-ink-faint">~ {schedule.endTime}</span>
        </p>
      )}

      <div className="flex items-center justify-center" style={{ minHeight: 36, marginTop: 2 }}>
        {state === 'bud' && (
          <Link
            to={`/write/${group.id}?date=${toDateParam(today)}`}
            className="relative inline-flex items-center"
          >
            <span className="absolute right-full mr-2" style={{ color: 'var(--color-lg-accent)' }}>
              <PencilIcon />
            </span>
            <span
              className="text-lg-md font-bold text-lg-ink"
              style={{
                background:
                  'linear-gradient(transparent 62%, var(--color-lg-highlight) 62%, var(--color-lg-highlight) 92%, transparent 92%)',
                padding: '0 2px',
              }}
            >
              일지 쓰기
            </span>
          </Link>
        )}
        {state === 'bloom' && (
          <p className="text-lg-sm font-bold text-lg-ink-faint">
            <span aria-hidden="true">✓</span> 일지 작성 완료
          </p>
        )}
        {state === 'sprout' && schedule && (
          <p className="text-lg-sm font-bold text-lg-ink-faint">
            {formatClassTimeStatus(now, today, schedule)}
          </p>
        )}
      </div>
    </div>
  )
}

export default SelectedGroupInfo
