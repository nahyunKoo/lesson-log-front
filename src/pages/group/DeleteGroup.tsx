import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { deleteGroup } from '../../api/groups'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { FailureNotice } from '../../components/common/FailureNotice'
import type { Group } from '../../types/group'
import { GROUP_LIST } from '../../utils/backPath'

interface DeleteGroupProps {
  group: Group
}

export function DeleteGroup({ group }: DeleteGroupProps) {
  const navigate = useNavigate()
  const [isAsking, setIsAsking] = useState(false)
  const deletion = useMutation({
    mutationFn: () => deleteGroup(group.id),
    onSuccess: () =>
      navigate(GROUP_LIST.path, {
        replace: true,
        state: { notice: { message: `${group.name} 반을 삭제했어요` } },
      }),
  })

  const handleDelete = () => {
    setIsAsking(false)
    deletion.mutate()
  }

  return (
    <>
      {deletion.isError && (
        <FailureNotice message="반을 삭제하지 못했어요." onRetry={handleDelete} />
      )}
      <Button
        variant="text"
        className="text-ui-danger"
        disabled={deletion.isPending}
        onClick={() => setIsAsking(true)}
      >
        반 삭제
      </Button>
      {isAsking && (
        <ConfirmDialog
          title={`${group.name} 반을 삭제할까요?`}
          description="앞으로 잡힌 수업이 없어져요. 쓴 일지와 학생은 남아요."
          confirmLabel="삭제"
          onConfirm={handleDelete}
          onCancel={() => setIsAsking(false)}
        />
      )}
    </>
  )
}
