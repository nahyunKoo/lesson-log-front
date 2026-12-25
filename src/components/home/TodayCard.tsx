import type { KeyboardEvent, MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import ClassFlower, { type FlowerState } from '../flower/ClassFlower'
import { getTodayOrbGradient } from '../flower/palette'
import Card from '../layout/Card'
import WriteJournalLink from '../journal/WriteJournalLink'
import type { Group, Student } from '../../types/group'
import { toDateParam } from '../../utils/weekRange'

interface TodayCardProps {
  group: Group
  state: FlowerState
  today: Date
  // design-spec.md 3장/5-2: 일지를 막 저장하고 돌아온 직후 한 번만, 이 카드의
  // 꽃이 피는 연출(bloomIn + 꽃잎 톡)을 재생한다. state가 'bloom'이 아니면 무시.
  justBloomed?: boolean
}

// 학생 이름 줄이 한 줄을 넘지 않게 — 3명부터는 앞 2명만 쓰고 "외 N명"으로
// 줄인다(그래도 길면 바깥 span의 truncate가 말줄임 처리).
function formatStudentNames(students: Student[]): string {
  if (students.length <= 2) return students.map((student) => student.name).join(' · ')

  const [first, second] = students
  return `${first.name} · ${second.name} 외 ${students.length - 2}명`
}

// design-spec.md 5-3 ①: 오늘 카드 — 폭 256, orb, 꽃 상자 64 + 글자, 아랫줄은
// 카드 맨 아래에 붙는다. 수업 전(sprout)이어도 바로 일지를 쓸 수 있게 일지
// 작성 완료(bloom)가 아니면 늘 "일지 쓰기" 줄을 보여준다. 카드 전체를 눌러도
// 그룹 수정으로 이동한다 — 안에 "일지 쓰기"라는 또 다른 링크가 있어 진짜
// <a> 하나로 감쌀 수 없으므로(중첩 링크는 올바른 HTML이 아니다), 바깥은
// role="link"인 div로 두고 안쪽 WriteJournalLink 클릭은 버블링을 막는다.
function TodayCard({ group, state, today, justBloomed = false }: TodayCardProps) {
  const navigate = useNavigate()
  const color = group.color ?? 'lav'
  const schedule = group.schedule
  const studentNames = formatStudentNames(group.students)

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
            <ClassFlower
              color={color}
              state={state}
              size={56}
              justBloomed={state === 'bloom' && justBloomed}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
            <span className="text-lg-sm font-bold text-lg-ink-faint">{group.name}</span>
            {schedule && (
              <>
                <span className="text-lg-xl font-extrabold leading-none tracking-tighter text-lg-ink">
                  {schedule.startTime}
                </span>
                <span className="text-lg-sm text-lg-ink-faint">~ {schedule.endTime}</span>
              </>
            )}
            <span className="mt-1.5 truncate text-lg-sm text-lg-ink-faint">{studentNames}</span>
          </div>
        </div>

        <div className="mt-auto">
          {state !== 'bloom' && (
            <WriteJournalLink
              to={`/write/${group.id}?date=${toDateParam(today)}`}
              onClick={stopPropagation}
            />
          )}
          {state === 'bloom' && (
            <div className="flex min-h-[46px] items-center gap-1 text-lg-sm font-bold text-lg-ink-faint">
              <span aria-hidden="true">✓</span>
              <span>{justBloomed ? '일지 작성 완료 · 꽃이 피었어요' : '일지 작성 완료'}</span>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default TodayCard
