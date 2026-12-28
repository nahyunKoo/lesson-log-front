import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { createStudent } from '../../api/students'
import { NewStudentDialog } from '../../components/group/NewStudentDialog'
import { type StudentSearch, StudentStep } from '../../components/group/StudentStep'
import type { Group, Student } from '../../types/group'
import { formatGrade, getCommonGrade } from '../../utils/studentGrade'
import { formatGroupNames, listStudentSections } from '../../utils/studentList'
import { STUDENTS_KEY } from '../useStudentList'

const EMPTY_SEARCH: StudentSearch = { query: '', grade: '' }

interface StudentPickStepProps {
  group: Group | undefined
  groups: Group[]
  students: Student[]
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
  const queryClient = useQueryClient()
  const [search, setSearch] = useState(EMPTY_SEARCH)
  const [isAdding, setIsAdding] = useState(false)
  const [addedId, setAddedId] = useState<string | null>(null)
  const memberIds = group?.students.map(({ id }) => id) ?? []

  const addition = useMutation({
    mutationFn: createStudent,
    onSuccess: (student) => {
      queryClient.setQueryData<Student[]>(STUDENTS_KEY, (list = []) => [...list, student])
      onAdd(student.id)
      setAddedId(student.id)
      setSearch(EMPTY_SEARCH)
      setIsAdding(false)
    },
  })

  const findSameName = (name: string) => {
    const same = students.find((student) => student.name === name)
    return same ? `${formatGrade(same)}, ${formatGroupNames(groups, same.id)}` : null
  }

  const handleOpen = () => {
    addition.reset()
    setIsAdding(true)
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
        onAdd={handleOpen}
      />
      {isAdding && (
        <NewStudentDialog
          firstName={search.query.trim()}
          firstGrade={
            search.grade || getCommonGrade(students.filter(({ id }) => selectedIds.includes(id)))
          }
          findSameName={findSameName}
          isPending={addition.isPending}
          hasFailed={addition.isError}
          onAdd={(student) => addition.mutate(student)}
          onClose={() => setIsAdding(false)}
        />
      )}
    </>
  )
}
