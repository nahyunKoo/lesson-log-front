import { useState } from 'react'

import type { HomeworkItem, LessonEntry, LessonStudent } from '../../types/lesson'
import type { Textbook } from '../../types/textbook'
import { addToEveryone, changeStartPage, getUsedBooks } from '../../utils/homeworkPlan'
import { isItemInvalid } from '../../utils/lessonEntry'
import { findTextbook, findUnitAt, findUnitStartPage } from '../../utils/textbookUnits'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { SelectField } from '../common/SelectField'
import { HomeworkItemRow } from './HomeworkItemRow'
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
  const textbook = findTextbook(textbooks, item?.title ?? '')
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
        <div className="mt-3 flex flex-col gap-3">
          {textbook && textbook.units.length > 0 && (
            <SelectField
              label="단원"
              value={findUnitAt(textbook, item.startPage)?.name ?? ''}
              options={textbook.units.map(({ name }) => ({ value: name, label: name }))}
              onChange={(name) =>
                setItem(changeStartPage(item, findUnitStartPage(textbook, name), pageCount))
              }
            />
          )}
          <HomeworkItemRow key={item.id} item={item} pageCount={pageCount} onChange={setItem} />
        </div>
      )}
      {isAlreadyGiven && (
        <p className="mt-2 text-ui-note text-ui-ink-sub">이미 모두에게 있는 숙제예요.</p>
      )}
      <div className="mt-5 flex gap-3">
        <Button variant="text" onClick={onClose}>
          취소
        </Button>
        <Button
          className="flex-1"
          disabled={!item || isItemInvalid(item) || isAlreadyGiven}
          onClick={handleAdd}
        >
          {entries.length > 0 ? `${entries.length}명에게 추가` : '추가'}
        </Button>
      </div>
    </Dialog>
  )
}
