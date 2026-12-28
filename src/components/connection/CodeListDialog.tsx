import type { ConnectionCode } from '../../types/connection'
import type { Student } from '../../types/group'
import { formatCodeMessage } from '../../utils/connectionCode'
import { Button } from '../common/Button'
import { CopyButton } from '../common/CopyButton'
import { Dialog } from '../common/Dialog'
import { getStudentAppUrl } from './studentAppUrl'

interface CodeListDialogProps {
  students: Student[]
  codes: ConnectionCode[]
  onClose: () => void
}

export function CodeListDialog({ students, codes, onClose }: CodeListDialogProps) {
  return (
    <Dialog title="연결 코드" onClose={onClose}>
      <p className="mt-1 text-ui-body text-ui-ink-sub">
        학생마다 코드가 달라요. 받을 학생에게만 보내 주세요. 7일 안에 한 번만 쓸 수 있어요.
      </p>
      <ul className="mt-2 max-h-[42dvh] overflow-y-auto">
        {codes.map(({ studentId, code }) => {
          const name = students.find(({ id }) => id === studentId)?.name ?? ''
          return (
            <li
              key={studentId}
              className="flex min-h-14 items-center gap-3 border-b border-ui-line text-ui-body"
            >
              <b className="min-w-0 flex-1 font-semibold wrap-anywhere">{name}</b>
              <span className="tracking-[2px] tabular-nums select-text">{code}</span>
              <CopyButton
                variant="text"
                label="복사"
                ariaLabel={`${name} 코드 복사`}
                className="min-w-24"
                text={formatCodeMessage(name, code, getStudentAppUrl())}
              />
            </li>
          )
        })}
      </ul>
      <Button variant="text" className="mt-2 w-full" onClick={onClose}>
        닫기
      </Button>
    </Dialog>
  )
}
