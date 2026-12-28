import { GRADE_OPTIONS } from '../../utils/studentGrade'
import type { StudentSearch } from '../../utils/studentList'
import { SearchField } from '../common/SearchField'
import { SelectField } from '../common/SelectField'

interface StudentSearchBarProps {
  search: StudentSearch
  onChange: (search: StudentSearch) => void
}

export function StudentSearchBar({ search, onChange }: StudentSearchBarProps) {
  return (
    <div className="flex gap-3 px-5 pt-3.5 pb-1">
      <SearchField
        placeholder="이름이나 아이디"
        value={search.query}
        onChange={(query) => onChange({ ...search, query })}
      />
      <div className="w-24 shrink-0">
        <SelectField
          label="학년"
          isLabelHidden
          value={search.grade}
          options={[{ value: '', label: '전체' }, ...GRADE_OPTIONS]}
          onChange={(grade) => onChange({ ...search, grade })}
        />
      </div>
    </div>
  )
}
