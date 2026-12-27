import { useState } from 'react'

import type { JournalDetail } from '../../types/journal'
import { HOMEWORK_RESULT_LABELS } from '../../utils/lessonEntry'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'

type JournalStudent = JournalDetail['students'][number]

interface CopyByStudentDialogProps {
  journal: JournalDetail
  onCopy: (student: JournalStudent) => void
  onClose: () => void
}

export function CopyByStudentDialog({ journal, onCopy, onClose }: CopyByStudentDialogProps) {
  const [copiedIds, setCopiedIds] = useState<string[]>([])

  const handleCopy = (student: JournalStudent) => {
    onCopy(student)
    setCopiedIds((ids) => [...ids, student.id])
  }

  return (
    <Dialog title="학생별 복사" onClose={onClose}>
      <ul className="mt-2">
        {journal.students.map((student) => (
          <li
            key={student.id}
            className="flex min-h-14 items-center gap-3 border-b border-ui-line text-ui-control"
          >
            <span className="min-w-0 flex-1 truncate font-semibold">{student.name}</span>
            <span className="text-ui-note text-ui-ink-sub">
              {student.result && HOMEWORK_RESULT_LABELS[student.result]}
            </span>
            <Button
              variant="text"
              aria-label={`${student.name} 복사`}
              onClick={() => handleCopy(student)}
            >
              {copiedIds.includes(student.id) ? '복사됨' : '복사'}
            </Button>
          </li>
        ))}
      </ul>
      <Button variant="text" className="mt-2 w-full" onClick={onClose}>
        닫기
      </Button>
    </Dialog>
  )
}
