import { useState } from 'react'
import CircularAddButton from '../../components/common/CircularAddButton'
import GroupCard from '../../components/home/GroupCard'
import { getGroups } from '../../storage/groupStorage'

function HomePage() {
  const [groups] = useState(() => getGroups())

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary-wash px-4 pb-4 pt-6">
        <h1 className="text-title font-semibold text-foreground">수업</h1>
        <p className="mt-1 text-subhead text-foreground-secondary">담당 그룹 {groups.length}개</p>
      </header>

      <main className="flex flex-col gap-3 px-4 pb-44 pt-4">
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} />
        ))}
      </main>

      <CircularAddButton to="/group/new" ariaLabel="그룹 추가" label="그룹 추가" />
    </div>
  )
}

export default HomePage
