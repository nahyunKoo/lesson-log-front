import type { HomeworkItem } from '../../types/lesson'
import { changeStartPage, isPageReversed } from '../../utils/homeworkPlan'
import { PageField } from '../common/PageField'

interface PageRangeProps {
  item: HomeworkItem
  pageCount: number
  onChange: (item: HomeworkItem) => void
}

export function PageRange({ item, pageCount, onChange }: PageRangeProps) {
  const name = item.title || '교재'
  const isInvalid = isPageReversed(item)

  return (
    <span className="flex items-center gap-1">
      <PageField
        label={`${name} 시작 쪽`}
        value={item.startPage}
        isInvalid={isInvalid}
        onChange={(page) => onChange(changeStartPage(item, page, pageCount))}
      />
      <span className="text-ui-ink-sub">~</span>
      <PageField
        label={`${name} 끝 쪽`}
        value={item.endPage}
        isInvalid={isInvalid}
        onChange={(endPage) => onChange({ ...item, endPage })}
      />
    </span>
  )
}
