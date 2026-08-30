import { useState } from 'react'
import AddGroupButton from '../../components/home/AddGroupButton'
import GroupCard from '../../components/home/GroupCard'
import { getGroups } from '../../storage/groupStorage'

function HomePage() {
  const [groups] = useState(() => getGroups())

  return (
    <div className="min-h-screen bg-background">
      <header className="px-4 pb-2 pt-6">
        <h1 className="text-title font-semibold text-foreground">수업 관리</h1>
      </header>

      <main className="flex flex-col gap-3 px-4 pb-28 pt-2">
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} />
        ))}
      </main>

      <AddGroupButton />
    </div>
  )
}

export default HomePage
