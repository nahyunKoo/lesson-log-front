import { type HomeworkRow, isRangeInvalid } from '../../utils/lessonEntry'
import { PageField } from '../common/PageField'

interface HomeworkRangeRowProps {
  row: HomeworkRow
  onChange: (row: HomeworkRow) => void
}

export function HomeworkRangeRow({ row, onChange }: HomeworkRangeRowProps) {
  const { title, startPage, endPage } = row
  const isReversed = startPage !== null && endPage !== null && isRangeInvalid(row)

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="w-24 shrink-0 text-ui-body font-semibold break-keep">{title}</span>
        <PageField
          label={`${title} 시작 쪽`}
          value={startPage}
          isInvalid={isReversed}
          onChange={(page) => onChange({ ...row, startPage: page })}
        />
        <span className="text-ui-ink-sub">~</span>
        <PageField
          label={`${title} 끝 쪽`}
          value={endPage}
          isInvalid={isReversed}
          onChange={(page) => onChange({ ...row, endPage: page })}
        />
        <span className="shrink-0 text-ui-body text-ui-ink-sub">쪽</span>
      </div>
      {isReversed && (
        <p className="mt-1 text-ui-note text-ui-danger">끝 쪽이 시작 쪽보다 앞이에요.</p>
      )}
    </div>
  )
}
