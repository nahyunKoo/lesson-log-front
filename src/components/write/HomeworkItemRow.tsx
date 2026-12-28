import { useState } from 'react'

import type { HomeworkItem } from '../../types/lesson'
import { isPageReversed } from '../../utils/homeworkPlan'
import { fieldClassName } from '../common/fieldStyles'
import { CloseIcon } from '../common/icons'
import { PageRange } from './PageRange'

interface HomeworkItemRowProps {
  item: HomeworkItem
  pageCount: number
  unitName?: string | undefined
  onChange: (item: HomeworkItem) => void
  onRemove?: () => void
}

export function HomeworkItemRow({
  item,
  pageCount,
  unitName,
  onChange,
  onRemove,
}: HomeworkItemRowProps) {
  const { kind, title } = item
  const name = title || '교재'
  // 이름을 치는 동안에도 입력칸이 남도록 처음 이름이 비었는지로만 정한다.
  const [isNameEditable] = useState(kind === 'print' || title === '')

  return (
    <div>
      <div className="flex items-center gap-1.5">
        {isNameEditable ? (
          <input
            type="text"
            aria-label={kind === 'print' ? '프린트 이름' : '교재 이름'}
            placeholder={kind === 'print' ? '프린트 이름' : '교재 이름'}
            autoComplete="off"
            value={title}
            onChange={(event) => onChange({ ...item, title: event.target.value })}
            className={`${fieldClassName} flex-1 px-3`}
          />
        ) : (
          <span className="min-w-0 flex-1 text-ui-control font-semibold wrap-anywhere">
            {title}
            {unitName && (
              <span className="block text-ui-note font-normal text-ui-ink-sub">{unitName}</span>
            )}
          </span>
        )}
        {kind === 'book' && (
          <span className="w-34 shrink-0">
            <PageRange item={item} pageCount={pageCount} onChange={onChange} />
          </span>
        )}
        {onRemove && (
          <button
            type="button"
            aria-label={`${name} 삭제`}
            onClick={onRemove}
            className="flex h-12 w-9 shrink-0 items-center justify-center text-ui-ink-sub active:bg-ui-press"
          >
            <CloseIcon />
          </button>
        )}
      </div>
      {isPageReversed(item) && (
        <p className="mt-1 text-ui-note text-ui-danger">끝 쪽이 시작 쪽보다 앞이에요.</p>
      )}
    </div>
  )
}
