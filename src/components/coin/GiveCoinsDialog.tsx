import { useState } from 'react'

import type { CoinGift } from '../../types/coin'
import type { Student } from '../../types/group'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'
import { TextField } from '../common/TextField'
import { CoinStepper } from './CoinStepper'
import { StudentPicker } from './StudentPicker'

const FIRST_AMOUNT = 10
const DEFAULT_REASON = '선생님 보너스'

interface GiveCoinsDialogProps {
  students: Student[]
  isForOne: boolean
  isPending: boolean
  hasFailed: boolean
  onGive: (gift: CoinGift) => void
  onClose: () => void
}

export function GiveCoinsDialog({
  students,
  isForOne,
  isPending,
  hasFailed,
  onGive,
  onClose,
}: GiveCoinsDialogProps) {
  const [studentIds, setStudentIds] = useState(isForOne ? students.map(({ id }) => id) : [])
  const [amount, setAmount] = useState(FIRST_AMOUNT)
  const [reason, setReason] = useState('')

  const getButtonLabel = () => {
    if (isForOne) return `${amount}개 주기`
    if (studentIds.length === 0) return '학생을 골라 주세요'
    return `${studentIds.length}명에게 ${amount}개씩 주기`
  }
  const handleGive = () => onGive({ studentIds, amount, reason: reason.trim() || DEFAULT_REASON })

  return (
    <Dialog
      title={isForOne ? `${students[0]?.name ?? ''}에게 코인 주기` : '코인 주기'}
      onClose={onClose}
    >
      <div className="mt-3 flex flex-col gap-3.5">
        {!isForOne && (
          <StudentPicker students={students} selectedIds={studentIds} onChange={setStudentIds} />
        )}
        <CoinStepper label="한 사람당" step={5} max={100} value={amount} onChange={setAmount} />
        <TextField
          label="이유"
          placeholder="어려운 문제를 끝까지 풀었어요"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={30}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
      {hasFailed && <FailureNotice message="코인을 주지 못했어요." onRetry={handleGive} />}
      <Button
        className="mt-5 w-full"
        disabled={studentIds.length === 0 || isPending}
        onClick={handleGive}
      >
        {getButtonLabel()}
      </Button>
    </Dialog>
  )
}
