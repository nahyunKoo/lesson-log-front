import type { HomeworkLesson } from '../../types/studentApp'
import { getDaysLeftText, getDueTitle } from '../../utils/studentHomework'
import { HomeworkCheckRow } from './HomeworkCheckRow'

interface LessonHomeworkProps {
  lesson: HomeworkLesson
  now: Date
  hasGroupName: boolean
  onCheck: (itemId: string, isChecked: boolean) => void
}

export function LessonHomework({ lesson, now, hasGroupName, onCheck }: LessonHomeworkProps) {
  const { groupName, nextClassDate, homework } = lesson
  const daysLeft = getDaysLeftText(nextClassDate, now)
  const doneCount = homework.filter(({ isChecked }) => isChecked).length

  return (
    <section>
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
        <div className="min-w-0">
          <h2 className="text-ui-section font-bold">
            {homework.length > 0 ? getDueTitle(nextClassDate) : '숙제가 없어요'}
          </h2>
          <p className="text-ui-note text-ui-ink-sub">
            {hasGroupName ? `${groupName}, ${daysLeft}` : daysLeft}
          </p>
        </div>
        {homework.length > 0 && (
          <p className="shrink-0 text-ui-note text-ui-ink-sub tabular-nums">
            {doneCount}/{homework.length}
          </p>
        )}
      </div>
      <ul>
        {homework.map((item) => (
          <HomeworkCheckRow
            key={item.id}
            item={item}
            onChange={(isChecked) => onCheck(item.id, isChecked)}
          />
        ))}
      </ul>
    </section>
  )
}
