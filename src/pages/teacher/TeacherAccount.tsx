import { useState } from 'react'

import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { FailureNotice } from '../../components/common/FailureNotice'
import { TeacherDialog } from '../../components/teacher/TeacherDialog'
import type { Group } from '../../types/group'
import type { Teacher } from '../../types/teacher'
import { formatTeacherGroups, hasGroups } from '../../utils/teacherGroups'
import { useTeacherRemoval } from './useTeacherRemoval'

interface TeacherAccountProps {
  teacher: Teacher
  groups: Group[]
  onReset: () => void
  onClose: () => void
}

export function TeacherAccount({ teacher, groups, onReset, onClose }: TeacherAccountProps) {
  const [isAsking, setIsAsking] = useState(false)
  const removal = useTeacherRemoval(teacher, onClose)
  const isBlocked = hasGroups(groups, teacher.id)

  if (isAsking) {
    return (
      <ConfirmDialog
        title={`${teacher.name} 선생님을 내보낼까요?`}
        description="더는 로그인할 수 없어요. 쓴 일지는 남아요."
        confirmLabel="내보내기"
        onConfirm={() => {
          setIsAsking(false)
          removal.mutate()
        }}
        onCancel={() => setIsAsking(false)}
      />
    )
  }

  return (
    <TeacherDialog
      name={teacher.name}
      groupNames={formatTeacherGroups(groups, teacher.id)}
      onClose={onClose}
    >
      {removal.isError && (
        <FailureNotice message="내보내지 못했어요." onRetry={() => removal.mutate()} />
      )}
      <Button variant="text" className="w-full" onClick={onReset}>
        비밀번호 재설정
      </Button>
      <Button
        variant="text"
        className="mt-1 w-full text-ui-danger"
        disabled={isBlocked || removal.isPending}
        onClick={() => setIsAsking(true)}
      >
        내보내기
      </Button>
      {isBlocked && (
        <p className="text-center text-ui-note text-ui-ink-sub">
          맡은 반의 담당 선생님을 먼저 바꿔 주세요.
        </p>
      )}
    </TeacherDialog>
  )
}
