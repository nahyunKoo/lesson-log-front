import { formatCodeMessage } from '../../utils/connectionCode'
import { Button } from '../common/Button'
import { CopyButton } from '../common/CopyButton'
import { Dialog } from '../common/Dialog'

interface CodeDialogProps {
  studentName: string
  code: string
  onClose: () => void
}

export function CodeDialog({ studentName, code, onClose }: CodeDialogProps) {
  return (
    <Dialog title={`${studentName} 학생 연결 코드`} onClose={onClose}>
      <p className="mt-3 rounded-ui bg-ui-accent-wash py-3.5 text-center text-[26px] font-bold tracking-[4px] tabular-nums select-text">
        {code}
      </p>
      <p className="mt-2.5 text-ui-body text-ui-ink-sub">
        학생 앱에서 이 숫자를 넣으면 연결돼요. 7일 안에 한 번만 쓸 수 있어요.
      </p>
      <div className="mt-6 flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          닫기
        </Button>
        <CopyButton
          label="코드 복사"
          className="flex-1"
          text={formatCodeMessage(studentName, code)}
        />
      </div>
    </Dialog>
  )
}
