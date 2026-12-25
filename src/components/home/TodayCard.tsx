import type { KeyboardEvent, MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import ClassFlower, { type FlowerState } from '../flower/ClassFlower'
import { getTodayOrbGradient } from '../flower/palette'
import Card from '../layout/Card'
import WriteJournalLink from '../journal/WriteJournalLink'
import type { Group } from '../../types/group'
import { toDateParam } from '../../utils/weekRange'

interface TodayCardProps {
  group: Group
  state: FlowerState
  today: Date
}

// design-spec.md 5-3 ①: 오늘 카드 — 폭 256, orb, 꽃 상자 64 + 글자, 아랫줄은
// 상태(sprout/bud/bloom)에 따라 바뀌며 카드 맨 아래에 붙는다. 카드 전체를 눌러도
// 그룹 수정으로 이동한다 — 안에 "일지 쓰기"라는 또 다른 링크가 있어 진짜
// <a> 하나로 감쌀 수 없으므로(중첩 링크는 올바른 HTML이 아니다), 바깥은
// role="link"인 div로 두고 안쪽 WriteJournalLink 클릭은 버블링을 막는다.
function TodayCard({ group, state, today }: TodayCardProps) {
  const navigate = useNavigate()
  const color = group.color ?? 'lav'
  const schedule = group.schedule
  const studentNames = group.students.map((student) => student.name).join(' · ')

  const goToEdit = () => navigate(`/group/${group.id}/edit`)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    goToEdit()
  }

  const stopPropagation = (event: MouseEvent<HTMLAnchorElement>) => event.stopPropagation()

  return (
    <div
      role="link"
      tabIndex={0}
      onClick={goToEdit}
      onKeyDown={handleKeyDown}
      className="flex cursor-pointer"
    >
      <Card size="lg" orb={getTodayOrbGradient(color)} className="w-64">
        <div className="flex items-start gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center">
            <ClassFlower color={color} state={state} size={56} />
          </div>
          <div className="flex flex-col gap-0.5 pt-0.5">
            <span className="text-lg-sm font-bold text-lg-ink-faint">{group.name}</span>
            {schedule && (
              <>
                <span className="text-lg-xl font-extrabold leading-none tracking-tighter text-lg-ink">
                  {schedule.startTime}
                </span>
                <span className="text-lg-sm text-lg-ink-faint">~ {schedule.endTime}</span>
              </>
            )}
            <span className="mt-1.5 text-lg-sm text-lg-ink-faint">{studentNames}</span>
          </div>
        </div>

        <div className="mt-auto">
          {state === 'sprout' && (
            <div className="flex min-h-[46px] items-center text-lg-sm font-bold text-lg-ink-faint">
              수업 전
            </div>
          )}
          {state === 'bud' && (
            <WriteJournalLink
              to={`/write/${group.id}?date=${toDateParam(today)}`}
              onClick={stopPropagation}
            />
          )}
          {state === 'bloom' && (
            <div className="flex min-h-[46px] items-center gap-1 text-lg-sm font-bold text-lg-ink-faint">
              <span aria-hidden="true">✓</span>
              <span>일지 작성 완료</span>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default TodayCard
