import { useMutation, useQueryClient } from '@tanstack/react-query'

import { logOut } from '../../api/session'
import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { TeacherDialog } from '../../components/teacher/TeacherDialog'
import type { Group } from '../../types/group'
import type { Me } from '../../types/teacher'
import { formatTeacherGroups } from '../../utils/teacherGroups'
import { ME_KEY } from '../useMe'

interface MyAccountProps {
  me: Me
  groups: Group[]
  onClose: () => void
}

export function MyAccount({ me, groups, onClose }: MyAccountProps) {
  const queryClient = useQueryClient()
  const leaving = useMutation({
    mutationFn: logOut,
    onSuccess: () => {
      // 다음에 로그인한 선생님에게 앞 사람의 반과 학생이 보이지 않게 지운다.
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== ME_KEY[0] })
      queryClient.setQueryData(ME_KEY, null)
    },
  })

  return (
    <TeacherDialog name={me.name} groupNames={formatTeacherGroups(groups, me.id)} onClose={onClose}>
      {leaving.isError && (
        <FailureNotice message="로그아웃하지 못했어요." onRetry={() => leaving.mutate()} />
      )}
      <Button
        variant="text"
        className="w-full"
        disabled={leaving.isPending}
        onClick={() => leaving.mutate()}
      >
        로그아웃
      </Button>
    </TeacherDialog>
  )
}
