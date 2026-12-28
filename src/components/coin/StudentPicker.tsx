import type { Student } from '../../types/group'
import { CharacterFace } from '../character/CharacterFace'
import { Button } from '../common/Button'

interface StudentPickerProps {
  students: Student[]
  selectedIds: string[]
  onChange: (studentIds: string[]) => void
}

export function StudentPicker({ students, selectedIds, onChange }: StudentPickerProps) {
  const isAllSelected = selectedIds.length === students.length
  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
    )

  return (
    <div>
      <div className="-mr-3 flex items-center justify-between">
        <h3 className="text-ui-body font-semibold">받을 학생</h3>
        <Button
          variant="text"
          className="text-ui-body"
          onClick={() => onChange(isAllSelected ? [] : students.map(({ id }) => id))}
        >
          {isAllSelected ? '모두 해제' : '모두 선택'}
        </Button>
      </div>
      <div className="grid max-h-[26dvh] grid-cols-4 gap-1.5 overflow-y-auto p-px">
        {students.map((student) => (
          <button
            key={student.id}
            type="button"
            aria-pressed={selectedIds.includes(student.id)}
            onClick={() => toggle(student.id)}
            className="flex min-h-18.5 flex-col items-center gap-0.5 rounded-ui border border-ui-border px-0.5 py-1.5 text-ui-note wrap-anywhere aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash aria-pressed:ring-1 aria-pressed:ring-ui-accent aria-pressed:ring-inset"
          >
            <CharacterFace character={student} />
            {student.name}
          </button>
        ))}
      </div>
    </div>
  )
}
