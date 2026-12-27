import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { StepTabs } from '../../components/common/StepTabs'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { MemoStep } from '../../components/write/MemoStep'
import { PreviousStep } from '../../components/write/PreviousStep'
import { TodayStep } from '../../components/write/TodayStep'
import type { Lesson } from '../../types/lesson'
import { findMissingPart, isPresent, type LessonStep, needsCheck } from '../../utils/lessonEntry'
import { formatShortDate, parseDateParam } from '../../utils/weekRange'
import { useLessonDraft } from './useLessonDraft'
import { useTextbooks } from './useTextbooks'

const STEPS: { value: LessonStep; label: string }[] = [
  { value: 'previous', label: '지난 숙제' },
  { value: 'today', label: '진도와 숙제' },
  { value: 'memo', label: '메모' },
]

interface LessonEditorProps {
  savedLesson: Lesson
  backTo: string
}

export function LessonEditor({ savedLesson, backTo }: LessonEditorProps) {
  const navigate = useNavigate()
  const { lesson, completion, ...draft } = useLessonDraft(savedLesson)
  const [step, setStep] = useState<LessonStep>('previous')
  const textbooks = useTextbooks()
  const { message, showToast } = useToast()

  const { students, journalId } = lesson
  const classDate = parseDateParam(lesson.classDate)
  const dateLabel = classDate ? formatShortDate(classDate) : ''
  const subtitle = lesson.isExtra ? `${dateLabel} 보강` : dateLabel
  const stepIndex = STEPS.findIndex(({ value }) => value === step)
  const previousStep = STEPS[stepIndex - 1]?.value
  const nextStep = STEPS[stepIndex + 1]?.value
  const missing = findMissingPart(students)
  const isBlocked = missing !== null && (!nextStep || missing.step === step)
  const checkedCount = students.filter((student) => !needsCheck(student)).length

  const handleStepChange = (next: LessonStep) => {
    draft.saveUntouched()
    setStep(next)
  }

  const handleComplete = () => {
    completion.mutate(undefined, {
      onSuccess: ({ journalId: completedId }) => {
        void navigate(`/journal/${completedId}`, { replace: true, state: { from: backTo } })
      },
    })
  }

  const handlePrimary = () => {
    if (isBlocked) {
      showToast(missing.message)
      setStep(missing.step)
    } else if (nextStep) handleStepChange(nextStep)
    else handleComplete()
  }

  const getPrimaryLabel = () => {
    const lastLabel = journalId ? '저장' : '수업 마치기'
    const label = nextStep ? '다음' : lastLabel
    const hasUnchecked = step !== 'today' && checkedCount < students.length
    return hasUnchecked ? `${label} (${checkedCount}/${students.length})` : label
  }

  if (students.length === 0) {
    return (
      <SceneScreen
        title={lesson.groupName}
        subtitle={subtitle}
        backTo={backTo}
        place={lesson.place}
        students={[]}
        footer={<LinkButton to={`/group/${lesson.groupId}/edit`}>학생 추가</LinkButton>}
      >
        <StateMessage message="아직 학생이 없어요." />
      </SceneScreen>
    )
  }

  return (
    <SceneScreen
      title={lesson.groupName}
      subtitle={subtitle}
      backTo={backTo}
      place={lesson.place}
      students={students.filter((student) => isPresent(student) && !needsCheck(student))}
      contentKey={step}
      steps={<StepTabs label="쓰는 순서" steps={STEPS} value={step} onChange={handleStepChange} />}
      footer={
        <>
          {draft.hasSaveFailed && (
            <FailureNotice message="저장하지 못했어요." onRetry={draft.retrySave} />
          )}
          {completion.isError && !draft.hasSaveFailed && (
            <FailureNotice message="수업을 마치지 못했어요." onRetry={handleComplete} />
          )}
          <div className="flex gap-3">
            {previousStep && (
              <Button variant="text" onClick={() => handleStepChange(previousStep)}>
                이전
              </Button>
            )}
            <Button
              className="flex-1"
              aria-disabled={isBlocked}
              disabled={completion.isPending}
              onClick={handlePrimary}
            >
              {getPrimaryLabel()}
            </Button>
          </div>
        </>
      }
    >
      <div className="ui-enter">
        {step === 'previous' && <PreviousStep students={students} onChange={draft.changeEntries} />}
        {step === 'today' && (
          <TodayStep
            students={students}
            previousProgress={lesson.previousProgress}
            textbooks={textbooks}
            onChange={draft.changeEntries}
          />
        )}
        {step === 'memo' && (
          <MemoStep
            students={students}
            note={lesson.note}
            onChange={draft.changeEntries}
            onNoteChange={draft.changeNote}
          />
        )}
      </div>
      <Toast message={message} />
    </SceneScreen>
  )
}
