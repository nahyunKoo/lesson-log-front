import { useMutation, useQueryClient } from '@tanstack/react-query'

import { inviteTeacher } from '../../api/teachers'
import { InviteDialog } from '../../components/teacher/InviteDialog'
import type { Teacher } from '../../types/teacher'
import { TEACHERS_KEY } from '../useTeacherList'

interface InviteTeacherProps {
  onInvited: (teacher: Teacher) => void
  onClose: () => void
}

export function InviteTeacher({ onInvited, onClose }: InviteTeacherProps) {
  const queryClient = useQueryClient()
  const inviting = useMutation({
    mutationFn: inviteTeacher,
    onSuccess: async (teacher) => {
      await queryClient.invalidateQueries({ queryKey: TEACHERS_KEY })
      onInvited(teacher)
    },
  })

  return (
    <InviteDialog
      isPending={inviting.isPending}
      hasFailed={inviting.isError}
      onInvite={(teacher) => inviting.mutate(teacher)}
      onClose={onClose}
    />
  )
}
