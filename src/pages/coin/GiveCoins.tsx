import { useMutation, useQueryClient } from '@tanstack/react-query'

import { giveCoins } from '../../api/coins'
import { GiveCoinsDialog } from '../../components/coin/GiveCoinsDialog'
import type { Student } from '../../types/group'
import { useNotice } from '../useNotice'
import { STUDENTS_KEY } from '../useStudentList'

interface GiveCoinsProps {
  students: Student[]
  isForOne: boolean
  onClose: () => void
}

export function GiveCoins({ students, isForOne, onClose }: GiveCoinsProps) {
  const queryClient = useQueryClient()
  const showNotice = useNotice()
  const giving = useMutation({
    mutationFn: giveCoins,
    onSuccess: async (ids, { studentIds, amount }) => {
      await queryClient.invalidateQueries({ queryKey: STUDENTS_KEY })
      onClose()
      showNotice({
        message: isForOne
          ? `코인 ${amount}개를 줬어요`
          : `${studentIds.length}명에게 코인 ${amount}개씩 줬어요`,
        undo: { kind: 'cancel-coins', ids },
      })
    },
  })

  return (
    <GiveCoinsDialog
      students={students}
      isForOne={isForOne}
      isPending={giving.isPending}
      hasFailed={giving.isError}
      onGive={(gift) => giving.mutate(gift)}
      onClose={onClose}
    />
  )
}
