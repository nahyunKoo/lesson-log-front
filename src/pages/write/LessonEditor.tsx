import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { StepTabs } from '../../components/common/StepTabs'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { LessonFooter } from '../../components/write/LessonFooter'
import { MemoStep } from '../../components/write/MemoStep'
import { PreviousStep } from '../../components/write/PreviousStep'
import { TodayStep } from '../../components/write/TodayStep'
import type { Lesson } from '../../types/lesson'
import type { BackTarget } from '../../utils/backPath'
import { findMissingPart, isPresent, type LessonStep, needsCheck } from '../../utils/lessonEntry'
import { formatShortDate, parseDateParam } from '../../utils/weekRange'
import { useTextbooks } from '../useTextbooks'
import { ScheduleMenu } from './ScheduleMenu'
import { useLessonDraft } from './useLessonDraft'

const STEPS: { value: LessonStep; label: string }[] = [
  { value: 'previous', label: '지난 숙제' },
  { value: 'today', label: '진도와 숙제' },
  { value: 'memo', label: '메모' },
]

interface LessonEditorProps {
  savedLesson: Lesson
  backTo: BackTarget
}

export function LessonEditor({ savedLesson, backTo }: LessonEditorProps) {
  const navigate = useNavigate()
  const { lesson, completion, ...draft } = useLessonDraft(savedLesson)
  const [step, setStep] = useState<LessonStep>('previous')
  const { textbooks } = useTextbooks()
  const { message, showToast } = useToast()

  const { students, journalId } = lesson
  const classDate = parseDateParam(lesson.classDate)
  const dateLabel = classDate ? formatShortDate(classDate) : ''
  const subtitle = lesson.isExtra ? `${dateLabel} 보강` : dateLabel
  const stepIndex = STEPS.findIndex(({ value }) => value === step)
  const previousStep = STEPS[stepIndex - 1]?.value
  const nextStep = STEPS[stepIndex + 1]?.value
  const missing = findMissingPart(students)
  const isEditing = journalId !== null
  const isLast = isEditing || !nextStep
  const isBlocked = missing !== null && (isLast || missing.step === step)
  const checkedCount = students.filter((student) => !needsCheck(student)).length

  const handleStepChange = (next: LessonStep) => {
    draft.saveUntouched()
    setStep(next)
  }

  const handleComplete = () => {
    completion.mutate(undefined, {
      onSuccess: ({ journalId: completedId }) => {
        const path = `/journal/${completedId}`
        const state = backTo.path === path ? backTo.state : { back: backTo }
        void navigate(path, { replace: true, state })
      },
    })
  }

  const handlePrimary = () => {
    if (isBlocked) {
      showToast(missing.message)
      setStep(missing.step)
    } else if (isLast) handleComplete()
    else handleStepChange(nextStep)
  }

  const getPrimaryLabel = () => {
    if (isEditing) return '저장'
    const label = nextStep ? '다음' : '수업 마치기'
    const hasUnchecked = step !== 'today' && checkedCount < students.length
    return hasUnchecked ? `${label} (${checkedCount}/${students.length})` : label
  }

  const getFailure = () => {
    if (draft.hasSaveFailed) return { message: '저장하지 못했어요.', onRetry: draft.retrySave }
    if (!completion.isError) return null
    return { message: '수업을 마치지 못했어요.', onRetry: handleComplete }
  }

  return (
    <SceneScreen
      title={lesson.groupName}
      subtitle={subtitle}
      backTo={backTo}
      place={lesson.place}
      students={students.filter((student) => isPresent(student) && !needsCheck(student))}
      contentKey={step}
      action={!isEditing && <ScheduleMenu lesson={lesson} backTo={backTo} />}
      steps={
        <StepTabs
          label={isEditing ? '수정할 내용' : '쓰는 순서'}
          steps={STEPS}
          value={step}
          isOrdered={!isEditing}
          onChange={handleStepChange}
        />
      }
      footer={
        <LessonFooter
          label={getPrimaryLabel()}
          isBlocked={isBlocked}
          isPending={completion.isPending}
          failure={getFailure()}
          onPrevious={previousStep && !isEditing ? () => handleStepChange(previousStep) : undefined}
          onPrimary={handlePrimary}
        />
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
