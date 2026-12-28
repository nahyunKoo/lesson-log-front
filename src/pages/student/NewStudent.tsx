import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createStudent } from '../../api/students'
import { NewStudentDialog } from '../../components/student/NewStudentDialog'
import type { Group, StudentProfile } from '../../types/group'
import { formatGrade } from '../../utils/studentGrade'
import { formatGroupNames } from '../../utils/studentList'
import { STUDENTS_KEY } from '../useStudentList'

interface NewStudentProps {
  firstName: string
  firstGrade: string
  groups: Group[]
  students: StudentProfile[]
  onAdded: (student: StudentProfile) => void
  onClose: () => void
}

export function NewStudent({
  firstName,
  firstGrade,
  groups,
  students,
  onAdded,
  onClose,
}: NewStudentProps) {
  const queryClient = useQueryClient()
  const addition = useMutation({
    mutationFn: createStudent,
    onSuccess: (student) => {
      queryClient.setQueryData<StudentProfile[]>(STUDENTS_KEY, (list = []) => [...list, student])
      onAdded(student)
    },
  })

  const findSameName = (name: string) => {
    const same = students.find((student) => student.name === name)
    return same ? `${formatGrade(same)}, ${formatGroupNames(groups, same.id)}` : null
  }

  return (
    <NewStudentDialog
      firstName={firstName}
      firstGrade={firstGrade}
      findSameName={findSameName}
      isPending={addition.isPending}
      hasFailed={addition.isError}
      onAdd={(student) => addition.mutate(student)}
      onClose={onClose}
    />
  )
}
