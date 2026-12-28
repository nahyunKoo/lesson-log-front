import type { Group } from '../../types/group'
import { formatGroupNames, type StudentSearch, type StudentSection } from '../../utils/studentList'
import { Button } from '../common/Button'
import { CheckIcon, PlusIcon } from '../common/icons'
import { StateMessage } from '../common/StateMessage'
import { StudentRow } from '../student/StudentRow'
import { StudentSearchBar } from '../student/StudentSearchBar'

interface StudentStepProps {
  search: StudentSearch
  sections: StudentSection[]
  groups: Group[]
  selectedIds: string[]
  addedId: string | null
  onSearch: (search: StudentSearch) => void
  onChange: (studentIds: string[]) => void
  onAdd: () => void
}

export function StudentStep({
  search,
  sections,
  groups,
  selectedIds,
  addedId,
  onSearch,
  onChange,
  onAdd,
}: StudentStepProps) {
  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
    )

  return (
    <>
      <StudentSearchBar search={search} onChange={onSearch} />
      <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">학생</h2>
        <Button variant="text" className="gap-1 text-ui-body" onClick={onAdd}>
          <PlusIcon className="h-[18px] w-[18px]" />
          신규 학생
        </Button>
      </div>
      {sections.length === 0 && <StateMessage message="찾는 학생이 없어요." />}
      {sections.map(({ title, students }) => (
        <section key={title} aria-label={title}>
          <h3 className="px-5 pt-3 pb-0.5 text-ui-body font-semibold text-ui-ink-sub">{title}</h3>
          {students.map((student) => (
            <StudentRow
              key={student.id}
              student={student}
              note={[formatGroupNames(groups, student.id), ...student.textbooks].join(', ')}
              isSelected={selectedIds.includes(student.id)}
              isScrolledTo={student.id === addedId}
              onClick={() => toggle(student.id)}
            >
              <span className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full border border-ui-border text-transparent group-aria-pressed:border-ui-accent group-aria-pressed:bg-ui-accent group-aria-pressed:text-white">
                <CheckIcon className="h-4 w-4" />
              </span>
            </StudentRow>
          ))}
        </section>
      ))}
    </>
  )
}
