import { useState } from 'react'
import CircularAddButton from '../../components/common/CircularAddButton'
import EmptyState from '../../components/common/EmptyState'
import { UsersIcon } from '../../components/common/NavIcons'
import GroupCard from '../../components/home/GroupCard'
import { getGroups } from '../../storage/groupStorage'

function HomePage() {
  const [groups] = useState(() => getGroups())
  const hasGroups = groups.length > 0

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-primary-wash px-4 pb-4 pt-6">
        <h1 className="flex items-center gap-2 text-title font-semibold text-heading">
          <UsersIcon className="h-6 w-6" />
          수업
        </h1>
        <p className="mt-1 text-subhead text-foreground-secondary">담당 그룹 {groups.length}개</p>
      </header>

      <main className="flex flex-1 flex-col gap-3 px-4 pb-44 pt-4">
        {hasGroups ? (
          groups.map((group) => <GroupCard key={group.id} group={group} />)
        ) : (
          <EmptyState title="아직 등록된 그룹이 없습니다" description="새 그룹을 만들어보세요" />
        )}
      </main>

      <CircularAddButton to="/group/new" ariaLabel="그룹 추가" label="그룹 추가" />
    </div>
  )
}

export default HomePage
