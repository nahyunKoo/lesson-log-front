import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { addExtraLesson } from '../../api/lessons'
import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import type { Group } from '../../types/group'
import { formatMonthDay, isSameDay } from '../../utils/weekRange'
import type { useExtraDraft } from './useExtraDraft'

interface AddFooterProps {
  group: Group
  draft: ReturnType<typeof useExtraDraft>
  now: Date
  onPrevious: () => void
}

export function AddFooter({ group, draft, now, onPrevious }: AddFooterProps) {
  const { date, classDate, extra, hasLesson } = draft
  const navigate = useNavigate()
  const key = { groupId: group.id, classDate }

  const addition = useMutation({
    mutationFn: () => addExtraLesson(key, extra),
    onSuccess: () =>
      navigate(isSameDay(date, now) ? '/home' : `/journal?date=${classDate}`, {
        replace: true,
        state: { added: { ...key, groupName: group.name } },
      }),
  })

  return (
    <>
      {addition.isError && (
        <FailureNotice message="보강을 추가하지 못했어요." onRetry={() => addition.mutate()} />
      )}
      <div className="flex gap-3">
        <Button variant="text" onClick={onPrevious}>
          이전
        </Button>
        <Button
          className="flex-1"
          disabled={hasLesson || extra.studentIds.length === 0 || addition.isPending}
          onClick={() => addition.mutate()}
        >
          {formatMonthDay(date)}에 추가
        </Button>
      </div>
    </>
  )
}
