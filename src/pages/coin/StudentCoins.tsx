import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { cancelCoinGifts, fetchCoins } from '../../api/coins'
import { CoinAmount } from '../../components/coin/CoinAmount'
import { CoinRow } from '../../components/coin/CoinRow'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { ListFallback } from '../../components/common/ListFallback'
import { StateMessage } from '../../components/common/StateMessage'
import type { CoinRecord } from '../../types/coin'
import type { StudentProfile } from '../../types/group'
import { useNotice } from '../useNotice'
import { STUDENTS_KEY } from '../useStudentList'

interface StudentCoinsProps {
  student: StudentProfile
}

export function StudentCoins({ student }: StudentCoinsProps) {
  const queryClient = useQueryClient()
  const showNotice = useNotice()
  const [canceled, setCanceled] = useState<CoinRecord | null>(null)
  const { data, isError, refetch } = useQuery({
    queryKey: [...STUDENTS_KEY, student.id, 'coins'],
    queryFn: () => fetchCoins(student.id),
    gcTime: 0,
  })
  const cancellation = useMutation({
    mutationFn: ({ id }: CoinRecord) => cancelCoinGifts([id]),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: STUDENTS_KEY })
      showNotice({ message: '코인을 취소했어요' })
    },
    onError: () => showNotice({ message: '코인을 취소하지 못했어요' }),
  })

  if (!data) {
    return (
      <ListFallback
        errorMessage="코인 내역을 불러오지 못했어요."
        isError={isError}
        onRetry={() => void refetch()}
      />
    )
  }

  return (
    <>
      <div className="flex min-h-13 items-center justify-between px-5">
        <h2 className="text-ui-body font-semibold">모은 코인</h2>
        <CoinAmount amount={student.coins} />
      </div>
      {data.length === 0 && <StateMessage message="아직 받은 코인이 없어요." />}
      <ul>
        {data.map((record) => (
          <CoinRow
            key={record.id}
            record={record}
            isDisabled={cancellation.isPending}
            onCancel={() => setCanceled(record)}
          />
        ))}
      </ul>
      {canceled && (
        <ConfirmDialog
          title={`코인 ${canceled.amount}개를 취소할까요?`}
          description={`${student.name} 학생에게 준 코인이 없어져요.`}
          confirmLabel="코인 취소"
          onConfirm={() => {
            cancellation.mutate(canceled)
            setCanceled(null)
          }}
          onCancel={() => setCanceled(null)}
        />
      )}
    </>
  )
}
