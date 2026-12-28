import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { moveLesson } from '../../api/lessons'
import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { DayPicker } from '../../components/extra/DayPicker'
import { TimeFields } from '../../components/extra/TimeFields'
import { SceneScreen } from '../../components/layout/SceneScreen'
import type { Lesson } from '../../types/lesson'
import { type BackTarget, getCalendar } from '../../utils/backPath'
import type { Notice } from '../../utils/notice'
import { formatMonthDay, formatShortDate, parseDateParam } from '../../utils/weekRange'
import { useMoveDraft } from './useMoveDraft'

interface MoveLessonFormProps {
  lesson: Lesson
  backTo: BackTarget
}

export function MoveLessonForm({ lesson, backTo }: MoveLessonFormProps) {
  const { groupId, groupName, classDate, startTime, endTime } = lesson
  const navigate = useNavigate()
  const { date, time, move, ownLesson, ...draft } = useMoveDraft(lesson)
  const oldDate = parseDateParam(classDate)
  const newKey = { groupId, classDate: move.classDate }

  const notice: Notice = {
    message: `${formatShortDate(date)} ${move.startTime}로 바꿨어요`,
    lesson: newKey,
    ...(startTime &&
      endTime && {
        undo: { kind: 'move-lesson', key: newKey, move: { classDate, startTime, endTime } },
      }),
  }

  const moving = useMutation({
    mutationFn: () => moveLesson({ groupId, classDate }, move),
    onSuccess: () => {
      const isFromCalendar = backTo.path.startsWith('/journal')
      const { path } = isFromCalendar ? getCalendar(move.classDate) : backTo
      return navigate(path, { replace: true, state: { notice } })
    },
  })

  return (
    <SceneScreen
      title="일정 변경"
      backTo={backTo}
      place={lesson.place}
      students={lesson.students}
      footer={
        <>
          {moving.isError && (
            <FailureNotice message="일정을 바꾸지 못했어요." onRetry={() => moving.mutate()} />
          )}
          <Button
            disabled={draft.isUnchanged || ownLesson !== undefined || moving.isPending}
            onClick={() => moving.mutate()}
          >
            {formatMonthDay(date)}로 변경
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 px-5 pt-3">
        <div>
          <h2 className="text-ui-section font-bold">{groupName}</h2>
          <p className="text-ui-note text-ui-ink-sub">
            {[oldDate && formatShortDate(oldDate), startTime].filter(Boolean).join(' ')}에서 변경
          </p>
        </div>
        <DayPicker date={date} lessons={draft.lessons} now={new Date()} onChange={draft.setDate} />
        {ownLesson ? (
          <p aria-live="polite" className="text-ui-body font-semibold text-ui-late">
            이날은 {groupName} {ownLesson.isOff ? '휴강이에요' : '수업이 있어요'}
          </p>
        ) : (
          <TimeFields {...time} clash={draft.clash} onChange={draft.setTime} />
        )}
      </div>
    </SceneScreen>
  )
}
