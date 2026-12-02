import { useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import HeaderActionButton from '../../components/common/HeaderActionButton'
import PageHeader from '../../components/common/PageHeader'
import SectionHead from '../../components/common/SectionHead'
import GroupCard from '../../components/home/GroupCard'
import { getGroups } from '../../storage/groupStorage'
import { getTodayWeekday, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'

function getTodayHeaderLabel(): string {
  const today = new Date()
  const month = today.getMonth() + 1
  const day = today.getDate()
  const weekdayLabel = WEEKDAY_FULL_LABEL_BY_VALUE[getTodayWeekday()]

  return `${month}월 ${day}일 ${weekdayLabel}`
}

function HomePage() {
  const [groups] = useState(() => getGroups())
  const hasGroups = groups.length > 0

  const todayWeekday = getTodayWeekday()
  const todayGroupCount = groups.filter((group) =>
    group.schedule?.days.includes(todayWeekday),
  ).length
  const totalStudentCount = groups.reduce((sum, group) => sum + group.students.length, 0)

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <PageHeader
        eyebrow={getTodayHeaderLabel()}
        title="수업 관리"
        subtitle={`오늘 수업 ${todayGroupCount}개 · 전체 학생 ${totalStudentCount}명`}
        action={
          <HeaderActionButton to="/group/new" ariaLabel="수업 그룹 추가">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </HeaderActionButton>
        }
      />

      <main className="flex flex-1 flex-col gap-3 px-5 pb-24 pt-1">
        <SectionHead title="수업 그룹" trailing={`${groups.length}개`} />

        {hasGroups ? (
          groups.map((group) => <GroupCard key={group.id} group={group} />)
        ) : (
          <EmptyState title="아직 등록된 그룹이 없습니다" description="새 그룹을 만들어보세요" />
        )}
      </main>
    </div>
  )
}

export default HomePage
