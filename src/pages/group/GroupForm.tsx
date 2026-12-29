import { type MouseEvent, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { CoinStepper } from '../../components/coin/CoinStepper'
import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { LeaveDialog } from '../../components/common/LeaveDialog'
import { StepTabs } from '../../components/common/StepTabs'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { GroupInfoStep } from '../../components/group/GroupInfoStep'
import { SceneScreen } from '../../components/layout/SceneScreen'
import type { Group, StudentProfile } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'
import { DeleteGroup } from './DeleteGroup'
import { GroupTeacher } from './GroupTeacher'
import { StudentPickStep } from './StudentPickStep'
import { useGroupDraft } from './useGroupDraft'
import { useGroupSave } from './useGroupSave'

type Step = 'info' | 'students'

const STEPS: { value: Step; label: string }[] = [
  { value: 'info', label: '반 정보' },
  { value: 'students', label: '학생' },
]

interface GroupFormProps {
  group: Group | undefined
  groups: Group[]
  myId: string
  students: StudentProfile[]
  backTo: BackTarget
}

export function GroupForm({ group, groups, myId, students, backTo }: GroupFormProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { draft, change, addStudent, missingInfo, missingStudents, form, ...info } = useGroupDraft(
    group,
    groups,
    myId,
  )
  const saving = useGroupSave(group, form)
  const [step, setStep] = useState<Step>(
    group && searchParams.get('step') === 'students' ? 'students' : 'info',
  )
  const [isLeaving, setIsLeaving] = useState(false)
  const { message, showToast } = useToast()

  const isNew = group === undefined
  const isNextStep = isNew && step === 'info'
  const missing = missingInfo ?? (isNextStep ? null : missingStudents)

  const handleBack = (event: MouseEvent) => {
    if (!info.isChanged) return
    event.preventDefault()
    setIsLeaving(true)
  }

  const handleStepChange = (next: Step) => {
    if (isNew && missingInfo) showToast(missingInfo)
    else setStep(next)
  }

  const handlePrimary = () => {
    if (missing) {
      showToast(missing)
      setStep(missingInfo ? 'info' : 'students')
    } else if (isNextStep) setStep('students')
    else saving.mutate()
  }

  const getPrimaryLabel = () => {
    if (!isNew) return '저장'
    if (isNextStep) return '다음'
    const { length } = draft.studentIds
    return length > 0 ? `반 만들기 (${length}명)` : '반 만들기'
  }

  return (
    <SceneScreen
      title={isNew ? '신규 반' : '반 수정'}
      backTo={backTo}
      onBack={handleBack}
      place={draft.place}
      students={students.filter(({ id }) => draft.studentIds.includes(id))}
      contentKey={step}
      steps={
        <StepTabs
          label={isNew ? '만드는 순서' : '수정할 내용'}
          steps={STEPS}
          value={step}
          isOrdered={isNew}
          onChange={handleStepChange}
        />
      }
      footer={
        <>
          {saving.isError && (
            <FailureNotice message="저장하지 못했어요." onRetry={() => saving.mutate()} />
          )}
          <div className="flex gap-3">
            {isNew && step === 'students' && (
              <Button variant="text" onClick={() => setStep('info')}>
                이전
              </Button>
            )}
            <Button
              className="flex-1"
              aria-disabled={missing !== null}
              disabled={saving.isPending}
              onClick={handlePrimary}
            >
              {getPrimaryLabel()}
            </Button>
          </div>
        </>
      }
    >
      {step === 'info' ? (
        <GroupInfoStep draft={draft} {...info} onChange={change}>
          {group && (
            <>
              <GroupTeacher
                value={draft.teacherId}
                onChange={(teacherId) => change({ teacherId })}
              />
              <CoinStepper
                label="일주일 코인"
                note="수업 횟수로 나눠서 줘요"
                step={10}
                max={200}
                value={draft.coinsPerWeek}
                onChange={(coinsPerWeek) => change({ coinsPerWeek })}
              />
              <DeleteGroup group={group} />
            </>
          )}
        </GroupInfoStep>
      ) : (
        <StudentPickStep
          group={group}
          groups={groups}
          students={students}
          selectedIds={draft.studentIds}
          onChange={(studentIds) => change({ studentIds })}
          onAdd={addStudent}
        />
      )}
      {isLeaving && (
        <LeaveDialog
          isNew={isNew}
          onLeave={() => void navigate(backTo.path, { replace: true, state: backTo.state })}
          onClose={() => setIsLeaving(false)}
        />
      )}
      <Toast message={message} />
    </SceneScreen>
  )
}
