import { useQuery } from '@tanstack/react-query'

import { issueTeacherCode } from '../../api/teachers'
import { Button } from '../../components/common/Button'
import { Dialog } from '../../components/common/Dialog'
import { FailureNotice } from '../../components/common/FailureNotice'
import { ListFallback } from '../../components/common/ListFallback'
import { CodeDialog } from '../../components/connection/CodeDialog'
import type { Teacher } from '../../types/teacher'
import { formatTeacherCodeMessage } from '../../utils/connectionCode'
import { useTeacherRemoval } from './useTeacherRemoval'

interface TeacherCodeProps {
  teacher: Teacher
  onClose: () => void
}

export function TeacherCode({ teacher, onClose }: TeacherCodeProps) {
  const title = `${teacher.name} 선생님 연결 코드`
  const removal = useTeacherRemoval(teacher, onClose)
  const { data, isError, refetch } = useQuery({
    queryKey: ['teacher-code', teacher.id],
    queryFn: () => issueTeacherCode(teacher.id),
    gcTime: 0,
  })

  if (!data) {
    return (
      <Dialog title={title} onClose={onClose}>
        <ListFallback
          errorMessage="코드를 만들지 못했어요."
          isError={isError}
          onRetry={() => void refetch()}
        />
      </Dialog>
    )
  }

  return (
    <CodeDialog
      title={title}
      code={data}
      description="앱에서 이 코드를 넣고 비밀번호를 직접 정해요. 7일 안에 한 번만 쓸 수 있어요."
      message={formatTeacherCodeMessage(teacher.name, data)}
      onClose={onClose}
    >
      {removal.isError && (
        <FailureNotice message="취소하지 못했어요." onRetry={() => removal.mutate()} />
      )}
      {!teacher.isConnected && (
        <Button
          variant="text"
          className="mt-2 w-full text-ui-danger"
          disabled={removal.isPending}
          onClick={() => removal.mutate()}
        >
          초대 취소
        </Button>
      )}
    </CodeDialog>
  )
}
