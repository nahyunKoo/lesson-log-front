import type { LessonSummary } from '../../types/lesson'
import { formatFullDateWithWeekday, parseDateParam } from '../../utils/weekRange'
import { CharacterScene } from '../character/CharacterScene'

interface NoLessonTodayProps {
  nextLesson: LessonSummary | undefined
}

export function NoLessonToday({ nextLesson }: NoLessonTodayProps) {
  const nextDate = nextLesson && parseDateParam(nextLesson.classDate)

  return (
    <>
      <div className="relative h-[clamp(150px,31vh,270px)] shrink-0">
        <CharacterScene place="meadow" studentIds={[]} />
      </div>
      <section className="shrink-0 px-5 py-4 text-center">
        <h2 className="text-ui-section font-bold">오늘은 수업이 없어요</h2>
        {nextLesson && nextDate && (
          <p className="mt-0.5 text-ui-note text-ui-ink-sub">
            다음 수업 {formatFullDateWithWeekday(nextDate)} {nextLesson.startTime}{' '}
            {nextLesson.groupName}
          </p>
        )}
      </section>
    </>
  )
}
