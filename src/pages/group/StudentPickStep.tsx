import { useState } from 'react'

import { StudentStep } from '../../components/group/StudentStep'
import type { Group, StudentProfile } from '../../types/group'
import { getCommonGrade } from '../../utils/studentGrade'
import { EMPTY_SEARCH, listStudentSections } from '../../utils/studentList'
import { NewStudent } from '../student/NewStudent'

interface StudentPickStepProps {
  group: Group | undefined
  groups: Group[]
  students: StudentProfile[]
  selectedIds: string[]
  onChange: (studentIds: string[]) => void
  onAdd: (studentId: string) => void
}

export function StudentPickStep({
  group,
  groups,
  students,
  selectedIds,
  onChange,
  onAdd,
}: StudentPickStepProps) {
  const [search, setSearch] = useState(EMPTY_SEARCH)
  const [isAdding, setIsAdding] = useState(false)
  const [addedId, setAddedId] = useState<string | null>(null)
  const memberIds = group?.students.map(({ id }) => id) ?? []

  const handleAdded = ({ id }: StudentProfile) => {
    onAdd(id)
    setAddedId(id)
    setSearch(EMPTY_SEARCH)
    setIsAdding(false)
  }

  return (
    <>
      <StudentStep
        search={search}
        sections={listStudentSections(students, { ...search, memberIds })}
        groups={groups}
        selectedIds={selectedIds}
        addedId={addedId}
        onSearch={setSearch}
        onChange={onChange}
        onAdd={() => setIsAdding(true)}
      />
      {isAdding && (
        <NewStudent
          firstName={search.query.trim()}
          firstGrade={
            search.grade || getCommonGrade(students.filter(({ id }) => selectedIds.includes(id)))
          }
          groups={groups}
          students={students}
          onAdded={handleAdded}
          onClose={() => setIsAdding(false)}
        />
      )}
    </>
  )
}
