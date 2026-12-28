import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { deleteStudent, updateStudent } from '../../api/students'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EditStudentDialog } from '../../components/student/EditStudentDialog'
import type { Group, Student, StudentInfo } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'

interface EditStudentProps {
  student: Student
  groups: Group[]
  backTo: BackTarget
  onSaved: () => void
  onClose: () => void
}

export function EditStudent({ student, groups, backTo, onSaved, onClose }: EditStudentProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isDeleting, setIsDeleting] = useState(false)
  const onlyMemberGroup = groups.find(({ students }) => students.length === 1)

  const update = useMutation({
    mutationFn: (info: StudentInfo) => updateStudent(student.id, info),
    onSuccess: async () => {
      await queryClient.invalidateQueries()
      onSaved()
    },
  })
  const deletion = useMutation({
    mutationFn: () => deleteStudent(student.id),
    onSuccess: () =>
      navigate(backTo.path, {
        replace: true,
        state: { notice: { message: `${student.name} 학생을 삭제했어요` } },
      }),
  })

  if (isDeleting) {
    return (
      <ConfirmDialog
        title={`${student.name} 학생을 삭제할까요?`}
        description="모은 코인과 앱 연결이 없어져요. 쓴 일지는 남아요."
        confirmLabel="삭제"
        onConfirm={() => {
          setIsDeleting(false)
          deletion.mutate()
        }}
        onCancel={() => setIsDeleting(false)}
      />
    )
  }

  return (
    <EditStudentDialog
      student={student}
      isPending={update.isPending || deletion.isPending}
      hasSaveFailed={update.isError}
      hasDeleteFailed={deletion.isError}
      deleteBlockedBy={onlyMemberGroup?.name}
      onSave={(info) => update.mutate(info)}
      onDelete={() => setIsDeleting(true)}
      onClose={onClose}
    />
  )
}
