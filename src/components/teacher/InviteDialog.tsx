import { useState } from 'react'

import type { NewTeacher, TeacherRole } from '../../types/teacher'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'
import { SelectField } from '../common/SelectField'
import { TextField } from '../common/TextField'

const ROLES = [
  { value: 'member', label: '맡은 반만' },
  { value: 'admin', label: '모든 반 (관리자)' },
]

interface InviteDialogProps {
  isPending: boolean
  hasFailed: boolean
  onInvite: (teacher: NewTeacher) => void
  onClose: () => void
}

export function InviteDialog({ isPending, hasFailed, onInvite, onClose }: InviteDialogProps) {
  const [name, setName] = useState('')
  const [role, setRole] = useState<TeacherRole>('member')

  const handleInvite = () => onInvite({ name: name.trim(), role })

  return (
    <Dialog title="선생님 초대" onClose={onClose}>
      <div className="mt-3.5 flex flex-col gap-3.5">
        <TextField
          label="이름"
          autoComplete="off"
          enterKeyHint="done"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <SelectField
          label="볼 수 있는 반"
          value={role}
          options={ROLES}
          onChange={(value) => setRole(value === 'admin' ? 'admin' : 'member')}
        />
      </div>
      {hasFailed && <FailureNotice message="초대하지 못했어요." onRetry={handleInvite} />}
      <Button
        className="mt-5 w-full"
        disabled={name.trim() === '' || isPending}
        onClick={handleInvite}
      >
        연결 코드 만들기
      </Button>
    </Dialog>
  )
}
