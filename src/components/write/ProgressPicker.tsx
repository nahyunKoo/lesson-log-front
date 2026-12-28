import { useState } from 'react'

import type { LessonEntry, LessonStudent } from '../../types/lesson'
import type { Textbook } from '../../types/textbook'
import { getProgressOptions } from '../../utils/textbookUnits'
import { Button } from '../common/Button'
import { CheckIcon } from '../common/icons'
import { UnitDialog } from './UnitDialog'

interface ProgressPickerProps {
  students: LessonStudent[]
  previousProgress: string
  classProgress: string
  textbook: Textbook | undefined
  onChange: (entries: LessonEntry[]) => void
}

export function ProgressPicker({
  students,
  previousProgress,
  classProgress,
  textbook,
  onChange,
}: ProgressPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const units = textbook?.units ?? []
  const options = getProgressOptions({ previousProgress, classProgress, units })

  const handlePick = (progress: string) => {
    setIsOpen(false)
    onChange(
      students
        .filter(({ entry }) => entry.progress === '' || entry.progress === classProgress)
        .map(({ entry }) => ({ ...entry, progress })),
    )
  }

  return (
    <section aria-label="오늘 진도">
      <div className="-mr-3 flex items-center justify-between">
        <h2 className="text-ui-body font-semibold">오늘 진도</h2>
        <Button variant="text" onClick={() => setIsOpen(true)}>
          다른 단원
        </Button>
      </div>
      <div className="mt-1 flex flex-col gap-1.5">
        {options.map(({ label, unit }) => (
          <button
            key={label}
            type="button"
            aria-pressed={unit === classProgress}
            onClick={() => handlePick(unit)}
            className="group flex min-h-12.5 items-center gap-2.5 rounded-ui border border-ui-border px-3.5 py-2 text-left active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash"
          >
            <span className="w-16 shrink-0 text-ui-note text-ui-ink-sub">{label}</span>
            <span className="min-w-0 flex-1 text-ui-control font-semibold wrap-anywhere">
              {unit}
            </span>
            <CheckIcon className="invisible h-5 w-5 shrink-0 text-ui-accent group-aria-pressed:visible" />
          </button>
        ))}
      </div>
      {isOpen && (
        <UnitDialog
          textbook={textbook}
          selectedUnit={classProgress}
          onPick={handlePick}
          onClose={() => setIsOpen(false)}
        />
      )}
    </section>
  )
}
