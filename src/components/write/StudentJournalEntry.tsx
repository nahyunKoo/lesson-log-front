import type { Student } from '../../types/group'
import { inputClassName } from '../../utils/inputStyles'

interface StudentJournalEntryProps {
  student: Student
}

const segmentClassName =
  'flex h-11 flex-1 items-center justify-center text-subhead font-medium text-foreground-secondary has-[:checked]:bg-primary has-[:checked]:text-white'

function StudentJournalEntry({ student }: StudentJournalEntryProps) {
  const homeworkStatusName = `homework-status-${student.id}`

  return (
    <div className="flex flex-col gap-4 rounded-card border border-divider bg-surface px-4 py-4">
      <p className="text-headline font-semibold text-foreground">{student.name}</p>

      <div>
        <p className="mb-1.5 text-footnote text-foreground-secondary">숙제 상태</p>
        <div className="flex overflow-hidden rounded-control border border-divider">
          <label className={segmentClassName}>
            <input
              type="radio"
              name={homeworkStatusName}
              value="not-done"
              defaultChecked
              className="sr-only"
            />
            미완료
          </label>
          <label className={`${segmentClassName} border-l border-divider`}>
            <input type="radio" name={homeworkStatusName} value="done" className="sr-only" />
            완료
          </label>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-footnote text-foreground-secondary">진도</label>
        <input type="text" placeholder="오늘 진도를 입력하세요" className={inputClassName} />
      </div>

      <div>
        <label className="mb-1.5 block text-footnote text-foreground-secondary">숙제</label>
        <textarea
          placeholder="다음 숙제를 입력하세요"
          rows={2}
          className={`${inputClassName} resize-none`}
        />
      </div>
    </div>
  )
}

export default StudentJournalEntry
