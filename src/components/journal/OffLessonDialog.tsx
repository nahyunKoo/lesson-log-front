import type { LessonSummary } from '../../types/lesson'
import { formatShortDate, parseDateParam } from '../../utils/weekRange'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'

interface OffLessonDialogProps {
  lesson: LessonSummary
  isPending: boolean
  hasFailed: boolean
  onResume: () => void
  onClose: () => void
}

export function OffLessonDialog({
  lesson,
  isPending,
  hasFailed,
  onResume,
  onClose,
}: OffLessonDialogProps) {
  const { groupName, classDate, startTime } = lesson
  const date = parseDateParam(classDate)

  return (
    <Dialog title={groupName} onClose={onClose}>
      <p className="mt-1 text-ui-note text-ui-ink-sub">
        {[date && formatShortDate(date), startTime].filter(Boolean).join(' ')}, 휴강
      </p>
      {hasFailed && <FailureNotice message="휴강을 취소하지 못했어요." onRetry={onResume} />}
      <div className="mt-4.5 flex gap-2">
        <Button variant="text" className="min-w-16" onClick={onClose}>
          닫기
        </Button>
        <Button className="flex-1" disabled={isPending} onClick={onResume}>
          휴강 취소
        </Button>
      </div>
    </Dialog>
  )
}
