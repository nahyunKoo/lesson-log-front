import type { Student } from '../../types/group'
import { CharacterFace } from '../character/CharacterFace'
import { Button } from '../common/Button'

interface StudentPickerProps {
  students: Student[]
  selectedIds: string[]
  onChange: (studentIds: string[]) => void
}

export function StudentPicker({ students, selectedIds, onChange }: StudentPickerProps) {
  const isAll = students.every(({ id }) => selectedIds.includes(id))

  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
    )

  return (
    <section>
      <div className="flex items-center justify-between">
        <h3 className="text-ui-body font-semibold">오는 학생</h3>
        <Button
          variant="text"
          className="-mr-3"
          onClick={() => onChange(isAll ? [] : students.map(({ id }) => id))}
        >
          {isAll ? '모두 해제' : '모두 선택'}
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {students.map((student) => (
          <button
            key={student.id}
            type="button"
            aria-pressed={selectedIds.includes(student.id)}
            onClick={() => toggle(student.id)}
            className="flex min-h-[74px] min-w-0 flex-col items-center gap-0.5 rounded-ui border border-ui-border px-0.5 py-1.5 text-ui-note wrap-anywhere active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash"
          >
            <CharacterFace character={student} />
            {student.name}
          </button>
        ))}
      </div>
    </section>
  )
}
