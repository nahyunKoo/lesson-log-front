import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { removeExtraLesson } from '../api/lessons'
import { Button } from '../components/common/Button'
import { Toast } from '../components/common/Toast'
import { type AddedLesson, readAddedLesson } from '../utils/extraLesson'
import { formatShortDate, parseDateParam } from '../utils/weekRange'

const TOAST_MS = 5000

function getMessage({ classDate, groupName }: AddedLesson, hasFailed: boolean): string {
  if (hasFailed) return '되돌리지 못했어요'
  const date = parseDateParam(classDate)
  return `${date ? formatShortDate(date) : classDate} ${groupName} 보강을 추가했어요`
}

export function AddedLessonToast() {
  const location = useLocation()
  const { pathname, search } = location
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const added = readAddedLesson(location.state)
  const isShown = added !== null

  const dismiss = useCallback(() => {
    void navigate(pathname + search, { replace: true, state: null })
  }, [navigate, pathname, search])

  const undo = useMutation({
    mutationFn: removeExtraLesson,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['lessons'] })
      dismiss()
    },
  })

  useEffect(() => {
    if (!isShown) return
    const timer = window.setTimeout(dismiss, TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [isShown, dismiss])

  return (
    <Toast
      message={added && getMessage(added, undo.isError)}
      action={
        added && (
          <Button
            variant="text"
            className="pointer-events-auto shrink-0"
            onClick={() => undo.mutate(added)}
          >
            되돌리기
          </Button>
        )
      }
    />
  )
}
