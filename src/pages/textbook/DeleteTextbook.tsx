import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { deleteTextbook } from '../../api/textbooks'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { FailureNotice } from '../../components/common/FailureNotice'
import type { Textbook } from '../../types/textbook'
import { TEXTBOOK_LIST } from '../../utils/backPath'

interface DeleteTextbookProps {
  textbook: Textbook
}

export function DeleteTextbook({ textbook }: DeleteTextbookProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isAsking, setIsAsking] = useState(false)
  const deletion = useMutation({
    mutationFn: () => deleteTextbook(textbook.id),
    onSuccess: async () => {
      await navigate(TEXTBOOK_LIST.path, {
        replace: true,
        state: { notice: { message: '교재를 삭제했어요' } },
      })
      await queryClient.invalidateQueries({ queryKey: ['textbooks'] })
    },
  })

  const handleDelete = () => {
    setIsAsking(false)
    deletion.mutate()
  }

  return (
    <>
      {deletion.isError && (
        <FailureNotice message="교재를 삭제하지 못했어요." onRetry={handleDelete} />
      )}
      <Button
        variant="text"
        className="text-ui-danger"
        disabled={deletion.isPending}
        onClick={() => setIsAsking(true)}
      >
        교재 삭제
      </Button>
      {isAsking && (
        <ConfirmDialog
          title={`${textbook.name} 교재를 삭제할까요?`}
          description="쓴 일지는 남아요. 앞으로 숙제를 낼 때 목록에 안 나와요."
          confirmLabel="삭제"
          onConfirm={handleDelete}
          onCancel={() => setIsAsking(false)}
        />
      )}
    </>
  )
}
