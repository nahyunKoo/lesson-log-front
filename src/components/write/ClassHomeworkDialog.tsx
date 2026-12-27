import { useState } from 'react'

import type { HomeworkItem, LessonEntry, LessonStudent } from '../../types/lesson'
import { addToEveryone, getUsedBooks } from '../../utils/homeworkPlan'
import { isItemInvalid } from '../../utils/lessonEntry'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { HomeworkItemRow } from './HomeworkItemRow'
import { HomeworkPicker } from './HomeworkPicker'

interface ClassHomeworkDialogProps {
  students: LessonStudent[]
  pageCount: number
  onAdd: (entries: LessonEntry[]) => void
  onClose: () => void
}

export function ClassHomeworkDialog({
  students,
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
          usedTitles={[]}
          selectedTitle={item?.title}
          getStartPage={() => null}
          pageCount={pageCount}
          onPick={setItem}
        />
      </div>
      {item && (
        <div className="mt-3">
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
