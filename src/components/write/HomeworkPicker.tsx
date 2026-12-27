import { useState } from 'react'

import { textbookSchema } from '../../types/group'
import type { HomeworkItem } from '../../types/lesson'
import { createBookItem, createPrintItem } from '../../utils/homeworkPlan'

const CHIP_CLASS =
  'min-h-11 rounded-ui border border-ui-border px-3.5 text-ui-body active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash aria-pressed:text-ui-accent-press'
const ALL_BOOKS: string[] = textbookSchema.options.filter((title) => title !== '기타')

interface HomeworkPickerProps {
  books: string[]
  usedTitles: string[]
  selectedTitle?: string
  getStartPage: (title: string) => number | null
  pageCount: number
  onPick: (item: HomeworkItem) => void
}

export function HomeworkPicker({
  books,
  usedTitles,
  selectedTitle,
  getStartPage,
  pageCount,
  onPick,
}: HomeworkPickerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const titles = [...new Set([...books, ...(isExpanded ? ALL_BOOKS : [])])]

  return (
    <div className="flex flex-wrap gap-2 py-1">
      {titles
        .filter((title) => !usedTitles.includes(title))
        .map((title) => (
          <button
            key={title}
            type="button"
            aria-pressed={title === selectedTitle}
            onClick={() => onPick(createBookItem(title, getStartPage(title), pageCount))}
            className={CHIP_CLASS}
          >
            {title}
          </button>
        ))}
      {isExpanded ? (
        <button
          type="button"
          onClick={() => onPick(createBookItem('', null, pageCount))}
          className={CHIP_CLASS}
        >
          목록에 없는 교재
        </button>
      ) : (
        <button type="button" onClick={() => setIsExpanded(true)} className={CHIP_CLASS}>
          다른 교재
        </button>
      )}
      <button type="button" onClick={() => onPick(createPrintItem())} className={CHIP_CLASS}>
        프린트
      </button>
    </div>
  )
}
