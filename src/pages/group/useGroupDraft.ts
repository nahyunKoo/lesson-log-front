import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import type { Group } from '../../types/group'
import { formatOtherTimes } from '../../utils/formatSchedule'
import {
  buildSchedule,
  createDraftFrom,
  createEmptyDraft,
  findMissingInfo,
  findScheduleClash,
  getDraftTime,
  type GroupDraft,
  isDraftChanged,
  toGroupForm,
} from '../../utils/groupForm'
import { parseDateParam } from '../../utils/weekRange'

export function useGroupDraft(group: Group | undefined, groups: Group[], myId: string) {
  const [searchParams] = useSearchParams()
  const [first] = useState(() =>
    group
      ? createDraftFrom(group)
      : createEmptyDraft(
          groups.length,
          parseDateParam(searchParams.get('date')) ?? new Date(),
          myId,
        ),
  )
  const [draft, setDraft] = useState(first)

  const otherGroups = groups.filter(({ id }) => id !== group?.id)
  const time = getDraftTime(draft, otherGroups)
  const schedule = buildSchedule(draft.days, time, group?.schedule)

  return {
    draft,
    time,
    timeNote: formatOtherTimes(schedule),
    clash: findScheduleClash(schedule, otherGroups),
    missingInfo: findMissingInfo(draft, otherGroups),
    missingStudents: draft.studentIds.length === 0 ? '학생을 골라 주세요' : null,
    isChanged: isDraftChanged(first, draft),
    form: toGroupForm(draft, schedule),
    change: (change: Partial<GroupDraft>) => setDraft((current) => ({ ...current, ...change })),
    addStudent: (studentId: string) =>
      setDraft((current) => ({ ...current, studentIds: [...current.studentIds, studentId] })),
  }
}
