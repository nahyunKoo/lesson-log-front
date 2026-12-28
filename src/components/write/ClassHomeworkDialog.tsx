import { useState } from 'react'

import type { HomeworkItem, LessonEntry, LessonStudent } from '../../types/lesson'
import type { Textbook } from '../../types/textbook'
import { addToEveryone, getUsedBooks } from '../../utils/homeworkPlan'
import { isItemInvalid } from '../../utils/lessonEntry'
import { findTextbook, findUnitStartPage } from '../../utils/textbookUnits'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { ClassHomeworkFields } from './ClassHomeworkFields'
import { HomeworkPicker } from './HomeworkPicker'

interface ClassHomeworkDialogProps {
  students: LessonStudent[]
  textbooks: Textbook[]
  classProgress: string
  pageCount: number
  onAdd: (entries: LessonEntry[]) => void
  onClose: () => void
}

export function ClassHomeworkDialog({
  students,
  textbooks,
  classProgress,
  pageCount,
  onAdd,
  onClose,
}: ClassHomeworkDialogProps) {
  const [item, setItem] = useState<HomeworkItem | null>(null)
  const entries = item ? addToEveryone(students, item) : []
  const isAlreadyGiven = item !== null && entries.length === 0

  const handleAdd = () => {
    onAdd(entries)
    onClose()
  }

  return (
    <Dialog title="모두에게 숙제 추가" onClose={onClose}>
      <div className="mt-2">
        <HomeworkPicker
          books={getUsedBooks(students)}
          otherBooks={textbooks.map(({ name }) => name)}
          usedTitles={[]}
          selectedTitle={item?.title}
          getStartPage={(title) => findUnitStartPage(findTextbook(textbooks, title), classProgress)}
          pageCount={pageCount}
          onPick={setItem}
        />
      </div>
      {item && (
        <ClassHomeworkFields
          key={item.id}
          item={item}
          textbooks={textbooks}
          pageCount={pageCount}
          onChange={setItem}
        />
      )}
      {isAlreadyGiven && (
        <p className="mt-2 text-ui-note text-ui-ink-sub">이미 모두에게 있는 숙제예요.</p>
      )}
      <Button
        className="mt-5 w-full"
        disabled={!item || isItemInvalid(item) || isAlreadyGiven}
        onClick={handleAdd}
      >
        추가
      </Button>
    </Dialog>
  )
}
