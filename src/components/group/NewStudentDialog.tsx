import { useState } from 'react'

import type { NewStudent } from '../../types/group'
import { GRADE_OPTIONS, parseGrade } from '../../utils/studentGrade'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'
import { SelectField } from '../common/SelectField'
import { TextField } from '../common/TextField'

interface NewStudentDialogProps {
  firstName: string
  firstGrade: string
  findSameName: (name: string) => string | null
  isPending: boolean
  hasFailed: boolean
  onAdd: (student: NewStudent) => void
  onClose: () => void
}

export function NewStudentDialog({
  firstName,
  firstGrade,
  findSameName,
  isPending,
  hasFailed,
  onAdd,
  onClose,
}: NewStudentDialogProps) {
  const [name, setName] = useState(firstName)
  const [grade, setGrade] = useState(firstGrade)
  const sameName = findSameName(name.trim())

  const handleAdd = () => onAdd({ name: name.trim(), ...parseGrade(grade) })

  return (
    <Dialog title="신규 학생" onClose={onClose}>
      <div className="mt-3.5 flex flex-col gap-3.5">
        <div>
          <TextField
            label="이름"
            autoComplete="off"
            enterKeyHint="done"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <p aria-live="polite" className="mt-2 text-ui-note text-ui-ink-sub empty:hidden">
            {sameName && `같은 이름의 학생이 있어요. ${sameName}`}
          </p>
        </div>
        <SelectField label="학년" value={grade} options={GRADE_OPTIONS} onChange={setGrade} />
      </div>
      {hasFailed && <FailureNotice message="학생을 등록하지 못했어요." onRetry={handleAdd} />}
      <Button
        className="mt-5 w-full"
        disabled={name.trim() === '' || isPending}
        onClick={handleAdd}
      >
        등록
      </Button>
    </Dialog>
  )
}
