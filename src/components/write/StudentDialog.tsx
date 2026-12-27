import { useState } from 'react'

import type { HomeworkItem, LessonEntry, LessonStudent } from '../../types/lesson'
import type { Textbook } from '../../types/textbook'
import { getUsedBooks } from '../../utils/homeworkPlan'
import { formatHomework, HOMEWORK_RESULT_LABELS } from '../../utils/lessonEntry'
import { findMainTextbook, findTextbook, findUnitAt } from '../../utils/textbookUnits'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { PlusIcon } from '../common/icons'
import { HomeworkItemRow } from './HomeworkItemRow'
import { HomeworkPicker } from './HomeworkPicker'
import { StudentProgressField } from './StudentProgressField'

interface StudentDialogProps {
  student: LessonStudent
  textbooks: Textbook[]
  pageCount: number
  onChange: (entry: LessonEntry) => void
  onNext: (() => void) | undefined
  onClose: () => void
}

export function StudentDialog({
  student,
  textbooks,
  pageCount,
  onChange,
  onNext,
  onClose,
}: StudentDialogProps) {
  const [isPicking, setIsPicking] = useState(false)
  const { entry, previous, nextPageByBook } = student
  const { homework, previousResult } = entry

  const changeHomework = (changed: HomeworkItem[]) => onChange({ ...entry, homework: changed })

  return (
    <Dialog title={student.name} onClose={onClose}>
      {previous && previous.homework.length > 0 && (
        <p className="mt-1 text-ui-note text-ui-ink-sub">
          지난 숙제 {formatHomework(previous.homework)}
          {previousResult && `, ${HOMEWORK_RESULT_LABELS[previousResult]}`}
        </p>
      )}
      <h3 className="mt-4 mb-2 text-ui-body font-semibold">다음 숙제</h3>
      <div className="flex flex-col gap-2">
        {homework.map((item) => (
          <HomeworkItemRow
            key={item.id}
            item={item}
            pageCount={pageCount}
            unitName={findUnitAt(findTextbook(textbooks, item.title), item.startPage)?.name}
            onChange={(changed) =>
              changeHomework(homework.map((other) => (other.id === item.id ? changed : other)))
            }
            onRemove={() => changeHomework(homework.filter(({ id }) => id !== item.id))}
          />
        ))}
      </div>
      {isPicking ? (
        <div className="mt-3">
          <HomeworkPicker
            books={getUsedBooks([student])}
            otherBooks={textbooks.map(({ name }) => name)}
            usedTitles={homework.map(({ title }) => title)}
            getStartPage={(title) => nextPageByBook[title] ?? null}
            pageCount={pageCount}
            onPick={(item) => {
              changeHomework([...homework, item])
              setIsPicking(false)
            }}
          />
        </div>
      ) : (
        <Button variant="text" className="-ml-3 gap-1" onClick={() => setIsPicking(true)}>
          <PlusIcon className="h-[18px] w-[18px]" />
          숙제 추가
        </Button>
      )}
      <div className="mt-4">
        <StudentProgressField
          textbook={findMainTextbook([student], textbooks)}
          progress={entry.progress}
          onChange={(progress) => onChange({ ...entry, progress })}
        />
      </div>
      <div className="mt-5 flex gap-3">
        {onNext && (
          <Button variant="text" onClick={onClose}>
            확인
          </Button>
        )}
        <Button className="flex-1" onClick={onNext ?? onClose}>
          {onNext ? '다음 학생' : '확인'}
        </Button>
      </div>
    </Dialog>
  )
}
