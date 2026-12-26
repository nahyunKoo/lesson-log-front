import { useState } from 'react'

import type { LessonEntry, LessonStudent } from '../../types/lesson'
import { changeHomework, getHomeworkRows, togglePrint } from '../../utils/lessonEntry'
import { Button } from '../common/Button'
import { HomeworkRangeRow } from './HomeworkRangeRow'

interface HomeworkFieldsProps {
  student: LessonStudent
  onChange: (entry: LessonEntry) => void
  onCopy: () => void
}

export function HomeworkFields({ student, onChange, onCopy }: HomeworkFieldsProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const hasPrint = student.entry.homework.some(({ kind }) => kind === 'print')

  return (
    <section>
      <h2 className="mb-2 text-ui-section font-bold">숙제</h2>
      <div className="flex flex-col gap-2">
        {getHomeworkRows(student).map((row) => (
          <HomeworkRangeRow
            key={row.title}
            row={row}
            onChange={(changed) => onChange(changeHomework(student, changed))}
          />
        ))}
      </div>
      {isExpanded ? (
        <div className="mt-2 -ml-3 flex flex-col items-start">
          <Button variant="text" onClick={() => onChange(togglePrint(student.entry))}>
            {hasPrint ? '프린트 빼기' : '프린트 넣기'}
          </Button>
          <Button variant="text" onClick={onCopy}>
            다른 학생에게도 넣기
          </Button>
        </div>
      ) : (
        <Button variant="text" className="mt-2 -ml-3" onClick={() => setIsExpanded(true)}>
          더 넣기
        </Button>
      )}
    </section>
  )
}
