import type { LessonEntry, LessonStudent } from '../../types/lesson'
import { isPresent } from '../../utils/lessonEntry'
import { TextAreaField } from '../common/TextAreaField'

interface MemoStepProps {
  students: LessonStudent[]
  note: string
  onChange: (entries: LessonEntry[]) => void
  onNoteChange: (note: string) => void
}

export function MemoStep({ students, note, onChange, onNoteChange }: MemoStepProps) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-4">
      <TextAreaField label="반 전체" value={note} onChange={onNoteChange} />
      {students.filter(isPresent).map(({ id, name, entry }) => (
        <TextAreaField
          key={id}
          label={name}
          value={entry.memo ?? ''}
          onChange={(memo) => onChange([{ ...entry, memo }])}
        />
      ))}
    </div>
  )
}
