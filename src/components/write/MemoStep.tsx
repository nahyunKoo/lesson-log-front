import type { LessonEntry, LessonStudent } from '../../types/lesson'
import { isPresent } from '../../utils/lessonEntry'
import { TextAreaField } from '../common/TextAreaField'
import { MemoRow } from './MemoRow'

interface MemoStepProps {
  students: LessonStudent[]
  note: string
  onChange: (entries: LessonEntry[]) => void
  onNoteChange: (note: string) => void
}

export function MemoStep({ students, note, onChange, onNoteChange }: MemoStepProps) {
  return (
    <>
      <div className="px-5 pt-4">
        <TextAreaField
          label="반 메모"
          value={note}
          placeholder="수업에서 있었던 일"
          onChange={onNoteChange}
        />
      </div>
      <h2 className="mt-5 mb-1 px-5 text-ui-body font-semibold">학생 메모</h2>
      <ul>
        {students.filter(isPresent).map(({ id, name, entry }) => (
          <MemoRow
            key={id}
            name={name}
            memo={entry.memo ?? ''}
            onChange={(memo) => onChange([{ ...entry, memo }])}
          />
        ))}
      </ul>
    </>
  )
}
