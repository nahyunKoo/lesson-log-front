import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { createGroup, updateGroup } from '../../api/groups'
import type { Group, GroupForm } from '../../types/group'
import { getCalendar, GROUP_LIST, HOME } from '../../utils/backPath'
import type { Notice } from '../../utils/notice'
import { toDateParam } from '../../utils/weekRange'

function getPathAfterCreate(openedDate: string | null): string {
  if (!openedDate) return GROUP_LIST.path
  return openedDate === toDateParam(new Date()) ? HOME.path : getCalendar(openedDate).path
}

export function useGroupSave(group: Group | undefined, form: GroupForm) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const openedDate = searchParams.get('date')

  const leaveWith = (path: string, notice: Notice) =>
    navigate(path, { replace: true, state: { notice } })

  return useMutation({
    mutationFn: async () => {
      if (group) {
        await updateGroup(group.id, form)
        return leaveWith(`/group/${group.id}`, { message: '저장했어요' })
      }
      const created = await createGroup(form)
      return leaveWith(getPathAfterCreate(openedDate), {
        message: `${created.name} 반을 만들었어요`,
        undo: { kind: 'delete-group', groupId: created.id },
        lesson: { groupId: created.id, classDate: openedDate ?? toDateParam(new Date()) },
      })
    },
  })
}
