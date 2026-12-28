import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { resetConnection } from '../../api/connections'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { FailureNotice } from '../../components/common/FailureNotice'
import { StudentCodeDialog } from '../../components/connection/StudentCodeDialog'
import type { StudentProfile } from '../../types/group'
import { STUDENTS_KEY } from '../useStudentList'

interface ConnectionStatusProps {
  student: StudentProfile
}

export function ConnectionStatus({ student }: ConnectionStatusProps) {
  const queryClient = useQueryClient()
  const [isAsking, setIsAsking] = useState(false)
  const resetting = useMutation({
    mutationFn: () => resetConnection(student.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: STUDENTS_KEY }),
  })

  const handleReset = () => {
    setIsAsking(false)
    resetting.mutate()
  }

  return (
    <>
      <div className="flex min-h-11 items-center justify-between">
        {student.isConnected ? '연결됨' : '연결 전'}
        {student.isConnected && (
          <Button
            variant="text"
            className="-mr-3 text-ui-body"
            disabled={resetting.isPending}
            onClick={() => setIsAsking(true)}
          >
            연결 코드 재발급
          </Button>
        )}
      </div>
      {resetting.isError && <FailureNotice message="재발급하지 못했어요." onRetry={handleReset} />}
      {isAsking && (
        <ConfirmDialog
          title="연결 코드를 재발급할까요?"
          description="지금 쓰는 폰의 연결이 끊겨요. 새 코드를 넣으면 코인과 캐릭터가 그대로 이어져요."
          confirmLabel="재발급"
          onConfirm={handleReset}
          onCancel={() => setIsAsking(false)}
        />
      )}
      {resetting.data && (
        <StudentCodeDialog
          studentName={student.name}
          code={resetting.data.code}
          onClose={resetting.reset}
        />
      )}
    </>
  )
}
