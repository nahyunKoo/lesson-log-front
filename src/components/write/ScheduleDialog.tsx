import { Link, type LinkProps } from 'react-router-dom'

import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'

const ROW_CLASS =
  'flex min-h-13 w-full items-center border-b border-ui-line px-5 text-left text-ui-control font-semibold active:bg-ui-press'

interface ScheduleDialogProps {
  title: string
  subtitle: string
  moveLink: Pick<LinkProps, 'to' | 'state'>
  removeLabel: string
  isPending: boolean
  hasFailed: boolean
  onRemove: () => void
  onClose: () => void
}

export function ScheduleDialog({
  title,
  subtitle,
  moveLink,
  removeLabel,
  isPending,
  hasFailed,
  onRemove,
  onClose,
}: ScheduleDialogProps) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="mt-1 text-ui-note text-ui-ink-sub">{subtitle}</p>
      <div className="-mx-5 mt-2">
        <Link {...moveLink} replace className={ROW_CLASS}>
          날짜와 시간 변경
        </Link>
        <button type="button" disabled={isPending} onClick={onRemove} className={ROW_CLASS}>
          {removeLabel}
        </button>
      </div>
      {hasFailed && <FailureNotice message="일정을 바꾸지 못했어요." onRetry={onRemove} />}
      <Button variant="text" className="mt-1.5 w-full" onClick={onClose}>
        닫기
      </Button>
    </Dialog>
  )
}
