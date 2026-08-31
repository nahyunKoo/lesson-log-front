import { useState } from 'react'
import CircularAddButton from '../../components/common/CircularAddButton'
import GroupCard from '../../components/home/GroupCard'
import { getGroups } from '../../storage/groupStorage'

function HomePage() {
  const [groups] = useState(() => getGroups())

  return (
    <div className="min-h-screen bg-background">
      <header className="px-4 pb-2 pt-6">
        <h1 className="text-title font-semibold text-foreground">수업 관리</h1>
      </header>

      <main className="flex flex-col gap-3 px-4 pb-44 pt-2">
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} />
        ))}
      </main>

      <CircularAddButton to="/group/new" ariaLabel="그룹 추가" label="그룹 추가" />
    </div>
  )
}

export default HomePage
