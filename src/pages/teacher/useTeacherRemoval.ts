import { useMutation, useQueryClient } from '@tanstack/react-query'

import { removeTeacher } from '../../api/teachers'
import type { Teacher } from '../../types/teacher'
import { useNotice } from '../useNotice'
import { TEACHERS_KEY } from '../useTeacherList'

export function useTeacherRemoval({ id, name, isConnected }: Teacher, onRemoved: () => void) {
  const queryClient = useQueryClient()
  const showNotice = useNotice()

  return useMutation({
    mutationFn: () => removeTeacher(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: TEACHERS_KEY })
      onRemoved()
      showNotice({
        message: isConnected ? `${name} 선생님을 내보냈어요` : '초대를 취소했어요',
      })
    },
  })
}
