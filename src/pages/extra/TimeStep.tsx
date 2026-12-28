import { DayPicker } from '../../components/extra/DayPicker'
import { StudentPicker } from '../../components/extra/StudentPicker'
import { TimeFields } from '../../components/extra/TimeFields'
import type { Group } from '../../types/group'
import { formatSchedule } from '../../utils/formatSchedule'
import type { useExtraDraft } from './useExtraDraft'

interface TimeStepProps {
  group: Group
  draft: ReturnType<typeof useExtraDraft>
  now: Date
}

export function TimeStep({ group, draft, now }: TimeStepProps) {
  return (
    <div className="flex flex-col gap-3 px-5 pt-3">
      <div>
        <h2 className="text-ui-section font-bold">{group.name}</h2>
        <p className="text-ui-note text-ui-ink-sub">{formatSchedule(group.schedule)}</p>
      </div>
      <DayPicker date={draft.date} lessons={draft.lessons} now={now} onChange={draft.changeDate} />
      {draft.ownLesson ? (
        <p aria-live="polite" className="text-ui-body font-semibold text-ui-late">
          이날은 {group.name} {draft.ownLesson.isOff ? '휴강이에요' : '수업이 있어요'}
        </p>
      ) : (
        <>
          <TimeFields {...draft.time} clash={draft.clash} onChange={draft.changeTime} />
          <StudentPicker
            students={group.students}
            selectedIds={draft.studentIds}
            onChange={draft.changeStudents}
          />
        </>
      )}
    </div>
  )
}
