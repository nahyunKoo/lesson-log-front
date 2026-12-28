import { useState } from 'react'

import type { Student, StudentInfo } from '../../types/group'
import { formatGrade, GRADE_OPTIONS, parseGrade } from '../../utils/studentGrade'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { FailureNotice } from '../common/FailureNotice'
import { SelectField } from '../common/SelectField'
import { TextField } from '../common/TextField'

const SEMESTERS = [
  { value: 'first', label: '1학기' },
  { value: 'second', label: '2학기' },
]

interface EditStudentDialogProps {
  student: Student
  isPending: boolean
  hasFailed: boolean
  onSave: (info: StudentInfo) => void
  onClose: () => void
}

export function EditStudentDialog({
  student,
  isPending,
  hasFailed,
  onSave,
  onClose,
}: EditStudentDialogProps) {
  const [name, setName] = useState(student.name)
  const [grade, setGrade] = useState(formatGrade(student))
  const [semester, setSemester] = useState(student.semester)

  const handleSave = () => onSave({ name: name.trim(), semester, ...parseGrade(grade) })

  return (
    <Dialog title="학생 수정" onClose={onClose}>
      <div className="mt-3.5 flex flex-col gap-3.5">
        <TextField
          label="이름"
          autoComplete="off"
          enterKeyHint="done"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="grid grid-cols-2 gap-2">
          <SelectField label="학년" value={grade} options={GRADE_OPTIONS} onChange={setGrade} />
          <SelectField
            label="학기"
            value={semester}
            options={SEMESTERS}
            onChange={(value) => setSemester(value === 'first' ? 'first' : 'second')}
          />
        </div>
      </div>
      {hasFailed && <FailureNotice message="저장하지 못했어요." onRetry={handleSave} />}
      <Button
        className="mt-5 w-full"
        disabled={name.trim() === '' || isPending}
        onClick={handleSave}
      >
        저장
      </Button>
    </Dialog>
  )
}
