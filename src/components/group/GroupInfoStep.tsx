import type { ReactNode } from 'react'

import type { GroupDraft, LessonTime } from '../../utils/groupForm'
import { TextField } from '../common/TextField'
import { TimeFields } from '../extra/TimeFields'
import { PlacePicker } from './PlacePicker'
import { WeekdayPicker } from './WeekdayPicker'

interface GroupInfoStepProps {
  draft: GroupDraft
  time: LessonTime
  clash: string | undefined
  timeNote: string
  children?: ReactNode
  onChange: (change: Partial<GroupDraft>) => void
}

export function GroupInfoStep({
  draft,
  time,
  clash,
  timeNote,
  children,
  onChange,
}: GroupInfoStepProps) {
  return (
    <div className="flex flex-col gap-3.5 px-5 pt-4.5">
      <TextField
        label="반 이름"
        placeholder="중1 심화"
        autoComplete="off"
        enterKeyHint="done"
        value={draft.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <PlacePicker value={draft.place} onChange={(place) => onChange({ place })} />
      <WeekdayPicker value={draft.days} onChange={(days) => onChange({ days })} />
      <TimeFields
        {...time}
        clash={clash}
        note={timeNote}
        onChange={(changed) => onChange({ time: changed })}
      />
      {children}
    </div>
  )
}
