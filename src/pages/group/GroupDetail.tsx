import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { buttonClassName } from '../../components/common/buttonStyles'
import { StepTabs } from '../../components/common/StepTabs'
import { SceneScreen } from '../../components/layout/SceneScreen'
import type { Group } from '../../types/group'
import { GROUP_LIST } from '../../utils/backPath'
import { formatSchedule } from '../../utils/formatSchedule'
import { GiveCoins } from '../coin/GiveCoins'
import { NoticeToast } from '../NoticeToast'
import { GroupStudents } from './GroupStudents'
import { PastLessons } from './PastLessons'

type Tab = 'students' | 'past'

const TABS: { value: Tab; label: string }[] = [
  { value: 'students', label: '학생' },
  { value: 'past', label: '지난 일지' },
]

interface GroupDetailProps {
  group: Group
}

export function GroupDetail({ group }: GroupDetailProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: Tab = searchParams.get('tab') === 'past' ? 'past' : 'students'
  const [isGiving, setIsGiving] = useState(false)
  const editPath = `/group/${group.id}/edit`

  return (
    <SceneScreen
      title={group.name}
      subtitle={formatSchedule(group.schedule)}
      backTo={GROUP_LIST}
      place={group.place ?? 'meadow'}
      students={group.students}
      contentKey={tab}
      action={
        <Link to={editPath} replace className={buttonClassName('text')}>
          수정
        </Link>
      }
      steps={
        <StepTabs
          label="반 내용"
          steps={TABS}
          value={tab}
          isOrdered={false}
          onChange={(next) => setSearchParams({ tab: next }, { replace: true })}
        />
      }
      footer={
        group.students.length > 0 && <Button onClick={() => setIsGiving(true)}>코인 주기</Button>
      }
    >
      {tab === 'past' && <PastLessons group={group} />}
      {tab === 'students' && <GroupStudents group={group} />}
      {isGiving && (
        <GiveCoins students={group.students} isForOne={false} onClose={() => setIsGiving(false)} />
      )}
      <NoticeToast />
    </SceneScreen>
  )
}
