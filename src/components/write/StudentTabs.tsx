import { chipClassName } from '../common/chipStyles'
import type { Student } from '../../types/group'

interface StudentTabsProps {
  students: Student[]
  selectedStudentId: string
  onSelect: (studentId: string) => void
}

function StudentTabs({ students, selectedStudentId, onSelect }: StudentTabsProps) {
  return (
    <div className="sticky top-0 z-10 -mx-4 border-b border-divider bg-background">
      <div className="flex gap-2 overflow-x-auto px-4 py-2">
        {students.map((student) => (
          <button
            key={student.id}
            type="button"
            onClick={() => onSelect(student.id)}
            className={`${chipClassName(student.id === selectedStudentId)} shrink-0 whitespace-nowrap`}
          >
            {student.name}
          </button>
        ))}
      </div>
    </div>
  )
}

export default StudentTabs
