import { useState } from 'react'
import { Link } from 'react-router-dom'

import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { AppScreen } from '../../components/layout/AppScreen'
import { getGroups } from '../../storage/groupStorage'

export function GroupPickerPage() {
  const [groups] = useState(getGroups)

  return (
    <AppScreen title="어느 반인가요?" backTo="/journal">
      {groups.length === 0 ? (
        <StateMessage message="아직 만든 반이 없어요.">
          <LinkButton to="/group/new">반 만들기</LinkButton>
        </StateMessage>
      ) : (
        <ul>
          {groups.map(({ id, name, students }) => (
            <li key={id} className="border-b border-ui-line">
              <Link
                to={`/write/${id}`}
                className="-mx-2 flex min-h-14 items-center justify-between gap-3 rounded-ui px-2 active:bg-ui-press"
              >
                <span className="truncate text-ui-control font-semibold">{name}</span>
                <span className="shrink-0 text-ui-note text-ui-ink-sub">{students.length}명</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppScreen>
  )
}
