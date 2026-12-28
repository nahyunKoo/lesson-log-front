import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

import { AddLink } from '../../components/common/AddLink'
import { Button } from '../../components/common/Button'
import { StepTabs } from '../../components/common/StepTabs'
import { GroupStep } from '../../components/extra/GroupStep'
import { GroupListFallback } from '../../components/group/GroupListFallback'
import { SceneScreen } from '../../components/layout/SceneScreen'
import type { Group, Student } from '../../types/group'
import { readBack } from '../../utils/backPath'
import { searchGroups } from '../../utils/groupSearch'
import { parseDateParam, startOfDay } from '../../utils/weekRange'
import { useGroupList } from '../useGroupList'
import { AddFooter } from './AddFooter'
import { TimeStep } from './TimeStep'
import { useExtraDraft } from './useExtraDraft'

const TITLE = '보강 추가'

type Step = 'group' | 'time'

const STEPS: { value: Step; label: string }[] = [
  { value: 'group', label: '반' },
  { value: 'time', label: '날짜와 시간' },
]

function getScene(group: Group | undefined, comingIds: string[] | null): Student[] {
  return (group?.students ?? []).filter(({ id }) => comingIds?.includes(id) ?? true)
}

export function ExtraLessonPage() {
  const now = new Date()
  const location = useLocation()
  const backTo = readBack(location.state)
  const [searchParams] = useSearchParams()
  const groupList = useGroupList()
  const { groups = [], isError, reload } = groupList
  const [step, setStep] = useState<Step>('group')
  const [query, setQuery] = useState('')
  const [pickedId, setPickedId] = useState<string | null>(null)

  const found = searchGroups(groups, query)
  const group = found.find(({ id }) => id === pickedId) ?? found[0]
  const draft = useExtraDraft(group, parseDateParam(searchParams.get('date')) ?? startOfDay(now))

  const handleSelect = (groupId: string) => {
    setPickedId(groupId)
    draft.resetTime()
  }

  const isTimeStep = step === 'time' && group !== undefined

  if (groups.length === 0) {
    return (
      <SceneScreen key="loading" title={TITLE} backTo={backTo} place="meadow" students={[]}>
        <GroupListFallback
          isError={isError}
          isEmpty={groupList.groups !== undefined}
          onRetry={reload}
        />
      </SceneScreen>
    )
  }

  return (
    <SceneScreen
      title={TITLE}
      backTo={backTo}
      place={group?.place ?? 'meadow'}
      students={getScene(group, isTimeStep ? draft.studentIds : null)}
      contentKey={step}
      steps={
        <StepTabs
          label="추가하는 순서"
          steps={STEPS}
          value={isTimeStep ? 'time' : 'group'}
          onChange={setStep}
        />
      }
      footer={
        isTimeStep ? (
          <AddFooter group={group} draft={draft} now={now} onPrevious={() => setStep('group')} />
        ) : (
          <Button disabled={!group} onClick={() => setStep('time')}>
            다음
          </Button>
        )
      }
    >
      {!isTimeStep && (
        <GroupStep
          groups={found}
          query={query}
          selectedId={group?.id}
          action={
            <AddLink
              to={`/group/new?date=${draft.classDate}`}
              state={{
                back: {
                  path: `/write?date=${draft.classDate}`,
                  label: TITLE,
                  state: { back: backTo },
                },
              }}
            >
              신규 반
            </AddLink>
          }
          onSearch={setQuery}
          onSelect={handleSelect}
        />
      )}
      {isTimeStep && <TimeStep group={group} draft={draft} now={now} />}
    </SceneScreen>
  )
}
