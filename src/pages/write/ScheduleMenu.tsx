import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { cancelLesson, removeExtraLesson } from '../../api/lessons'
import { lessonSaveQueue } from '../../api/saveQueue'
import { Button } from '../../components/common/Button'
import { ScheduleDialog } from '../../components/write/ScheduleDialog'
import type { Lesson } from '../../types/lesson'
import type { BackTarget } from '../../utils/backPath'
import { getMovePath } from '../../utils/lessonPath'
import type { Notice } from '../../utils/notice'
import { formatShortDate, parseDateParam } from '../../utils/weekRange'

interface ScheduleMenuProps {
  lesson: Lesson
  backTo: BackTarget
}

export function ScheduleMenu({ lesson, backTo }: ScheduleMenuProps) {
  const { groupId, groupName, classDate, startTime, endTime, students, note } = lesson
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  const key = { groupId, classDate }
  const date = parseDateParam(classDate)
  const dateLabel = date ? formatShortDate(date) : classDate
  const isWritten = note !== '' || students.some(({ isSaved }) => isSaved)
  const canDelete = lesson.isExtra && !isWritten

  const getNotice = (): Notice => {
    if (!canDelete) {
      return { message: `${groupName} 휴강으로 바꿨어요`, undo: { kind: 'resume-lesson', key } }
    }
    if (!startTime || !endTime) return { message: '보강을 삭제했어요' }
    const extra = { startTime, endTime, studentIds: students.map(({ id }) => id) }
    return { message: '보강을 삭제했어요', undo: { kind: 'add-extra', key, extra } }
  }

  const removal = useMutation({
    mutationFn: async () => {
      await lessonSaveQueue.flush()
      return canDelete ? removeExtraLesson(key) : cancelLesson(key)
    },
    onSuccess: () => navigate(backTo.path, { replace: true, state: { notice: getNotice() } }),
  })

  return (
    <>
      <Button variant="text" onClick={() => setIsOpen(true)}>
        일정 변경
      </Button>
      {isOpen && (
        <ScheduleDialog
          title={groupName}
          subtitle={startTime ? `${dateLabel} ${startTime}~${endTime}` : dateLabel}
          moveLink={{ to: getMovePath(groupId, classDate), state: { back: backTo } }}
          removeLabel={canDelete ? '보강 삭제' : '휴강'}
          isPending={removal.isPending}
          hasFailed={removal.isError}
          onRemove={() => removal.mutate()}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
