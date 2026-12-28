import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { updateStudent } from '../../api/students'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { EditStudentDialog } from '../../components/group/EditStudentDialog'
import { StudentRow } from '../../components/group/StudentRow'
import type { Student, StudentInfo } from '../../types/group'

interface GroupStudentsProps {
  students: Student[]
}

export function GroupStudents({ students }: GroupStudentsProps) {
  const queryClient = useQueryClient()
  const { message, showToast } = useToast()
  const [openedId, setOpenedId] = useState<string | null>(null)
  const opened = students.find(({ id }) => id === openedId)

  const update = useMutation({
    mutationFn: ({ id, info }: { id: string; info: StudentInfo }) => updateStudent(id, info),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['groups'] })
      setOpenedId(null)
      showToast('저장했어요')
    },
  })

  const handleOpen = (id: string) => {
    update.reset()
    setOpenedId(id)
  }

  return (
    <>
      <ul>
        {students.map((student) => (
          <li key={student.id}>
            <StudentRow student={student} onClick={() => handleOpen(student.id)} />
          </li>
        ))}
      </ul>
      {opened && (
        <EditStudentDialog
          student={opened}
          isPending={update.isPending}
          hasFailed={update.isError}
          onSave={(info) => update.mutate({ id: opened.id, info })}
          onClose={() => setOpenedId(null)}
        />
      )}
      <Toast message={message} />
    </>
  )
}
