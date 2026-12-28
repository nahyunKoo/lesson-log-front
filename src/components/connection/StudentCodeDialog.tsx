import { formatCodeMessage } from '../../utils/connectionCode'
import { CodeDialog } from './CodeDialog'
import { getStudentAppUrl } from './studentAppUrl'

interface StudentCodeDialogProps {
  studentName: string
  code: string
  onClose: () => void
}

export function StudentCodeDialog({ studentName, code, onClose }: StudentCodeDialogProps) {
  return (
    <CodeDialog
      title={`${studentName} 학생 연결 코드`}
      code={code}
      description="학생 앱에서 이 숫자를 넣으면 연결돼요. 7일 안에 한 번만 쓸 수 있어요."
      message={formatCodeMessage(studentName, code, getStudentAppUrl())}
      onClose={onClose}
    />
  )
}
