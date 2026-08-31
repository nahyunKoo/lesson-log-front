import type { SchoolLevel, Semester, Textbook } from '../../types/group'
import { formatStudentSummary } from '../../utils/formatStudentSummary'
import { inputClassName } from '../../utils/inputStyles'
import {
  GRADE_OPTIONS_BY_SCHOOL_LEVEL,
  SCHOOL_LEVEL_OPTIONS,
  SEMESTER_OPTIONS,
  TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL,
} from '../../utils/schoolLevelOptions'
import ChipGroup from '../common/ChipGroup'
import MultiChipGroup from './MultiChipGroup'

export interface DraftStudent {
  id: string
  name: string
  schoolLevel: SchoolLevel | null
  grade: number | null
  semester: Semester | null
  textbooks: Textbook[]
}

interface StudentCardProps {
  student: DraftStudent
  isExpanded: boolean
  onToggleExpand: () => void
  onChange: (student: DraftStudent) => void
  onDelete: () => void
}

function StudentCard({ student, isExpanded, onToggleExpand, onChange, onDelete }: StudentCardProps) {
  const gradeOptions = student.schoolLevel
    ? GRADE_OPTIONS_BY_SCHOOL_LEVEL[student.schoolLevel].map((grade) => ({
        value: grade,
        label: `${grade}학년`,
      }))
    : []

  return (
    <div className="rounded-card border border-divider bg-surface">
      <div className="flex items-center gap-2 px-4 py-3.5" onClick={onToggleExpand}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-headline font-semibold text-heading">
            {student.name.trim() || '이름 없음'}
          </p>
          <p className="mt-0.5 truncate text-footnote text-foreground-secondary">
            {formatStudentSummary(student)}
          </p>
        </div>

        <button
          type="button"
          aria-label="학생 삭제"
          onClick={(event) => {
            event.stopPropagation()
            onDelete()
          }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-foreground-secondary"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <svg
          className={`h-4 w-4 shrink-0 text-foreground-secondary ${isExpanded ? 'rotate-90' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </div>

      {isExpanded && (
        <div className="flex flex-col gap-4 border-t border-divider px-4 py-4">
          <div>
            <label className="mb-1.5 block text-footnote text-foreground-secondary">이름</label>
            <input
              type="text"
              value={student.name}
              onChange={(event) => onChange({ ...student, name: event.target.value })}
              placeholder="학생 이름"
              className={inputClassName}
            />
          </div>

          <div>
            <p className="mb-1.5 text-footnote text-foreground-secondary">학교급</p>
            <ChipGroup
              options={SCHOOL_LEVEL_OPTIONS}
              value={student.schoolLevel}
              onChange={(schoolLevel) =>
                onChange({
                  ...student,
                  schoolLevel,
                  grade: null,
                  textbooks: student.textbooks.filter((textbook) =>
                    TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL[schoolLevel].some(
                      (option) => option.value === textbook,
                    ),
                  ),
                })
              }
            />
          </div>

          {student.schoolLevel && (
            <div>
              <p className="mb-1.5 text-footnote text-foreground-secondary">학년</p>
              <ChipGroup
                options={gradeOptions}
                value={student.grade}
                onChange={(grade) => onChange({ ...student, grade })}
              />
            </div>
          )}

          {student.schoolLevel && (
            <div>
              <p className="mb-1.5 text-footnote text-foreground-secondary">학기</p>
              <ChipGroup
                options={SEMESTER_OPTIONS}
                value={student.semester}
                onChange={(semester) => onChange({ ...student, semester })}
              />
            </div>
          )}

          {student.schoolLevel && (
            <div>
              <p className="mb-1.5 text-footnote text-foreground-secondary">교재</p>
              <MultiChipGroup
                options={TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL[student.schoolLevel]}
                value={student.textbooks}
                onChange={(textbooks) => onChange({ ...student, textbooks })}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StudentCard
