import type { DraftStudent } from '../../types/group'
import { inputClassName } from '../../utils/inputStyles'
import {
  GRADE_OPTIONS_BY_SCHOOL_LEVEL,
  SCHOOL_LEVEL_OPTIONS,
  SEMESTER_OPTIONS,
  TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL,
} from '../../utils/schoolLevelOptions'
import { ChipGroup } from '../common/ChipGroup'
import { MultiChipGroup } from './MultiChipGroup'

interface StudentFieldsProps {
  student: DraftStudent
  onChange: (student: DraftStudent) => void
}

export function StudentFields({ student, onChange }: StudentFieldsProps) {
  const gradeOptions = student.schoolLevel
    ? GRADE_OPTIONS_BY_SCHOOL_LEVEL[student.schoolLevel].map((grade) => ({
        value: grade,
        label: `${grade}학년`,
      }))
    : []

  const levelTextbooks = student.schoolLevel
    ? TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL[student.schoolLevel]
    : []
  // 예전 이름으로 고른 교재도 보여야 뺄 수 있다.
  const olderTextbooks = student.textbooks
    .filter((name) => !levelTextbooks.some(({ value }) => value === name))
    .map((name) => ({ value: name, label: name }))

  return (
    <div className="flex flex-col gap-4 border-t border-divider px-4 py-4">
      <div>
        <label
          htmlFor={`${student.id}-name`}
          className="mb-1.5 block text-footnote text-foreground-secondary"
        >
          이름
        </label>
        <input
          id={`${student.id}-name`}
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
            options={[...levelTextbooks, ...olderTextbooks]}
            value={student.textbooks}
            onChange={(textbooks) => onChange({ ...student, textbooks })}
          />
        </div>
      )}
    </div>
  )
}
