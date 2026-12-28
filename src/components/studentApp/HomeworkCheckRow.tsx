import type { CheckItem } from '../../types/studentApp'
import { formatHomework } from '../../utils/lessonEntry'
import { getCheckNote } from '../../utils/studentHomework'
import { CheckIcon } from '../common/icons'

interface HomeworkCheckRowProps {
  item: CheckItem
  onChange: (isChecked: boolean) => void
}

export function HomeworkCheckRow({ item, onChange }: HomeworkCheckRowProps) {
  const note = getCheckNote(item)

  return (
    <li className="border-b border-ui-line">
      <button
        type="button"
        role="checkbox"
        aria-checked={item.isChecked}
        onClick={() => onChange(!item.isChecked)}
        className="group flex min-h-17 w-full items-center gap-3 px-5 py-2 text-left active:bg-ui-press"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-ui-check text-transparent group-aria-checked:border-ui-accent group-aria-checked:bg-ui-accent group-aria-checked:text-white">
          <CheckIcon className="h-[18px] w-[18px]" strokeWidth={3.4} />
        </span>
        <span className="min-w-0">
          <span className="block text-ui-control font-semibold wrap-anywhere group-aria-checked:text-ui-ink-sub">
            {formatHomework([item])}
          </span>
          {note && (
            <span
              className={`block text-ui-note ${item.isRangeChanged ? 'text-ui-late' : 'text-ui-ink-sub'}`}
            >
              {note}
            </span>
          )}
        </span>
      </button>
    </li>
  )
}
