import { useState } from 'react'

import type { LessonEntry, LessonStudent } from '../../types/lesson'
import type { Textbook } from '../../types/textbook'
import { changePageCount, findItemIds, getPageCount } from '../../utils/homeworkPlan'
import { getClassProgress, isPresent } from '../../utils/lessonEntry'
import { findMainTextbook } from '../../utils/textbookUnits'
import { Button } from '../common/Button'
import { PlusIcon } from '../common/icons'
import { ClassHomeworkDialog } from './ClassHomeworkDialog'
import { PageCountStepper } from './PageCountStepper'
import { ProgressPicker } from './ProgressPicker'
import { ProgressTextField } from './ProgressTextField'
import { StudentDialog } from './StudentDialog'
import { StudentHomeworkRow } from './StudentHomeworkRow'

interface TodayStepProps {
  students: LessonStudent[]
  previousProgress: string
  textbooks?: Textbook[]
  onChange: (entries: LessonEntry[]) => void
}

export function TodayStep({
  students,
  previousProgress,
  textbooks = [],
  onChange,
}: TodayStepProps) {
  const [openedId, setOpenedId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [adjustingIds, setAdjustingIds] = useState<string[] | null>(null)

  const present = students.filter(isPresent)
  const classProgress = getClassProgress(students)
  const pageCount = getPageCount(students)
  const textbook = findMainTextbook(present, textbooks)
  const openedIndex = present.findIndex(({ id }) => id === openedId)
  const opened = present[openedIndex]
  const next = present[openedIndex + 1]

  // 누르는 도중에 따로 정한 쪽수와 같아져도 그 숙제까지 함께 바뀌면 안 된다.
  const adjustableIds = adjustingIds ?? findItemIds(present, pageCount)

  const handlePageCountChange = (to: number) => {
    setAdjustingIds(adjustableIds)
    onChange(
      present.map(({ entry }) => ({
        ...entry,
        homework: changePageCount(entry.homework, { itemIds: adjustableIds, to }),
      })),
    )
  }

  const handleHomeworkChange = (entries: LessonEntry[]) => {
    setAdjustingIds(null)
    onChange(entries)
  }

  if (present.length === 0) {
    return <p className="px-5 py-16 text-center text-ui-body text-ui-ink-sub">모두 결석이에요</p>
  }

  return (
    <>
      <div className="px-5 pt-1.5">
        {textbook || previousProgress ? (
          <ProgressPicker
            students={present}
            previousProgress={previousProgress}
            classProgress={classProgress}
            textbook={textbook}
            onChange={onChange}
          />
        ) : (
          <ProgressTextField students={present} classProgress={classProgress} onChange={onChange} />
        )}
      </div>
      <div className="mt-3.5 flex items-center justify-between pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">다음 숙제</h2>
        <Button variant="text" className="gap-1" onClick={() => setIsAdding(true)}>
          <PlusIcon className="h-[18px] w-[18px]" />
          모두에게 추가
        </Button>
      </div>
      {adjustableIds.length > 0 && (
        <PageCountStepper value={pageCount} onChange={handlePageCountChange} />
      )}
      <ul className="border-t border-ui-line">
        {present.map((student) => (
          <StudentHomeworkRow
            key={student.id}
            student={student}
            classProgress={classProgress}
            onOpen={() => setOpenedId(student.id)}
          />
        ))}
      </ul>

      {isAdding && (
        <ClassHomeworkDialog
          students={present}
          textbooks={textbooks}
          classProgress={classProgress}
          pageCount={pageCount}
          onAdd={handleHomeworkChange}
          onClose={() => setIsAdding(false)}
        />
      )}
      {opened && (
        <StudentDialog
          key={opened.id}
          student={opened}
          textbooks={textbooks}
          pageCount={pageCount}
          onChange={(entry) => handleHomeworkChange([entry])}
          onNext={next && (() => setOpenedId(next.id))}
          onClose={() => setOpenedId(null)}
        />
      )}
    </>
  )
}
