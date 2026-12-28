import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { resumeLesson } from '../../api/lessons'
import { OffLessonDialog } from '../../components/journal/OffLessonDialog'
import { OffLessonRow } from '../../components/journal/OffLessonRow'
import type { LessonSummary } from '../../types/lesson'
import { getCalendar } from '../../utils/backPath'

interface OffLessonProps {
  lesson: LessonSummary
}

export function OffLesson({ lesson }: OffLessonProps) {
  const { groupId, classDate } = lesson
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)

  const resuming = useMutation({
    mutationFn: () => resumeLesson({ groupId, classDate }),
    onSuccess: async () => {
      await navigate(getCalendar(classDate).path, {
        replace: true,
        state: { notice: { message: '휴강을 취소했어요' } },
      })
      await queryClient.invalidateQueries({ queryKey: ['lessons'] })
    },
  })

  return (
    <>
      <OffLessonRow lesson={lesson} onOpen={() => setIsOpen(true)} />
      {isOpen && (
        <OffLessonDialog
          lesson={lesson}
          isPending={resuming.isPending}
          hasFailed={resuming.isError}
          onResume={() => resuming.mutate()}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
