import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'

interface LeaveDialogProps {
  isNew: boolean
  onLeave: () => void
  onClose: () => void
}

export function LeaveDialog({ isNew, onLeave, onClose }: LeaveDialogProps) {
  return (
    <Dialog title="저장하지 않고 나갈까요?" onClose={onClose}>
      <p className="mt-1 text-ui-body text-ui-ink-sub">
        {isNew ? '입력한' : '바꾼'} 내용이 없어져요.
      </p>
      <div className="mt-4.5 flex gap-2">
        <Button variant="text" className="min-w-16" onClick={onLeave}>
          나가기
        </Button>
        <Button className="flex-1" onClick={onClose}>
          계속 {isNew ? '입력' : '수정'}
        </Button>
      </div>
    </Dialog>
  )
}
