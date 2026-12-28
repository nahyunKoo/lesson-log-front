import type { LessonSummary } from '../../types/lesson'
import { HOME } from '../../utils/backPath'
import { getLessonPath } from '../../utils/lessonPath'
import {
  formatLessonTime,
  getLessonStatus,
  getStatusLabel,
  getTimingLabel,
} from '../../utils/lessonSummary'
import { ChevronLeftIcon, ChevronRightIcon } from '../common/icons'
import { LinkButton } from '../common/LinkButton'

interface SelectedLessonCardProps {
  lessons: LessonSummary[]
  selectedIndex: number
  now: Date
  onSelect: (index: number) => void
}

const ACTION_LABELS: Partial<Record<ReturnType<typeof getLessonStatus>, string>> = {
  done: '일지 보기',
  writing: '이어서 쓰기',
  editing: '이어서 수정',
}

const ARROW_CLASS =
  'absolute top-6 flex h-12 w-12 items-center justify-center rounded-full active:bg-ui-press disabled:text-ui-border'

export function SelectedLessonCard({
  lessons,
  selectedIndex,
  now,
  onSelect,
}: SelectedLessonCardProps) {
  const lesson = lessons[selectedIndex]
  if (!lesson) return null

  const previous = lessons[selectedIndex - 1]
  const next = lessons[selectedIndex + 1]
  const time = formatLessonTime(lesson)

  return (
    <section aria-label="고른 수업" className="relative shrink-0 px-5 pt-3 pb-3.5 text-center">
      <p className="text-ui-note font-semibold text-ui-accent">{getTimingLabel(lesson, now)}</p>
      <h2 className="truncate px-10 text-ui-section font-bold">{lesson.groupName}</h2>
      <p className="mt-0.5 mb-3 text-ui-note text-ui-ink-sub">
        {time && `${time}, `}
        {getStatusLabel(lesson, now)}
      </p>
      <LinkButton to={getLessonPath(lesson)} state={{ back: HOME }}>
        {ACTION_LABELS[getLessonStatus(lesson, now)] ?? '일지 쓰기'}
      </LinkButton>
      {lessons.length > 1 && (
        <>
          <button
            type="button"
            aria-label={previous ? `이전 수업 ${previous.groupName}` : '이전 수업 없음'}
            disabled={!previous}
            onClick={() => onSelect(selectedIndex - 1)}
            className={`${ARROW_CLASS} left-1.5`}
          >
            <ChevronLeftIcon className="h-6 w-6" />
          </button>
          <button
            type="button"
            aria-label={next ? `다음 수업 ${next.groupName}` : '다음 수업 없음'}
            disabled={!next}
            onClick={() => onSelect(selectedIndex + 1)}
            className={`${ARROW_CLASS} right-1.5`}
          >
            <ChevronRightIcon className="h-6 w-6" />
          </button>
        </>
      )}
    </section>
  )
}
