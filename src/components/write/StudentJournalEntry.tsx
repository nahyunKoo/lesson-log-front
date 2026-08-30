import ChipGroup from '../common/ChipGroup'
import type { Student } from '../../types/group'
import type { StudentJournalEntryDraft } from '../../types/journal'
import { inputClassName } from '../../utils/inputStyles'
import { getHomeworkRowKeys, HOMEWORK_STATUS_OPTIONS } from '../../utils/journalOptions'
import { SCHOOL_LEVEL_OPTIONS } from '../../utils/schoolLevelOptions'

interface StudentJournalEntryProps {
  student: Student
  draft: StudentJournalEntryDraft
  onChange: (draft: StudentJournalEntryDraft) => void
}

const readOnlyValueClassName =
  'w-full rounded-control bg-surface-input px-4 py-2.5 text-body text-foreground'

const numberInputClassName =
  'w-0 flex-1 rounded-control bg-surface-input px-3 py-2.5 text-center text-body text-foreground placeholder:text-foreground-secondary focus:border focus:border-primary focus:outline-none'

function StudentJournalEntry({ student, draft, onChange }: StudentJournalEntryProps) {
  const isAbsent = draft.homeworkStatus === 'absent'
  const isHomeworkDisabled = isAbsent || draft.homeworkStatus === 'not-done'

  const schoolLevelLabel = SCHOOL_LEVEL_OPTIONS.find(
    (option) => option.value === student.schoolLevel,
  )?.label

  const homeworkRowKeys = getHomeworkRowKeys(student)

  const handleHomeworkFieldChange = (key: string, field: 'start' | 'end', value: string) => {
    onChange({
      ...draft,
      homeworkByBook: {
        ...draft.homeworkByBook,
        [key]: { ...draft.homeworkByBook[key], [field]: value },
      },
    })
  }

  return (
    <div className="flex flex-col gap-4 rounded-card border border-divider bg-surface px-4 py-4">
      <p className="text-headline font-semibold text-foreground">{student.name}</p>

      <div>
        <p className="mb-1.5 text-footnote text-foreground-secondary">숙제 상태</p>
        <ChipGroup
          options={HOMEWORK_STATUS_OPTIONS}
          value={draft.homeworkStatus}
          onChange={(homeworkStatus) => onChange({ ...draft, homeworkStatus })}
        />
        {isAbsent && (
          <p className="mt-1.5 text-footnote text-foreground-secondary">
            결석 처리되어 진도·숙제는 입력하지 않습니다.
          </p>
        )}
      </div>

      <div
        className={
          isAbsent ? 'pointer-events-none flex flex-col gap-3 opacity-40' : 'flex flex-col gap-3'
        }
      >
        <p className="text-subhead font-semibold text-foreground">진도</p>

        <div>
          <p className="mb-1.5 text-footnote text-foreground-secondary">학년</p>
          <div className={readOnlyValueClassName}>
            {schoolLevelLabel} {student.grade}학년
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-footnote text-foreground-secondary">교재</p>
          <div className={readOnlyValueClassName}>{student.textbooks.join(', ')}</div>
        </div>

        <div>
          <p className="mb-1.5 text-footnote text-foreground-secondary">단원</p>
          <input
            type="text"
            value={draft.progressUnit}
            onChange={(event) => onChange({ ...draft, progressUnit: event.target.value })}
            placeholder="예: 이차방정식"
            className={inputClassName}
          />
        </div>
      </div>

      <div
        className={
          isHomeworkDisabled
            ? 'pointer-events-none flex flex-col gap-4 opacity-40'
            : 'flex flex-col gap-4'
        }
      >
        <p className="text-subhead font-semibold text-foreground">숙제</p>

        {homeworkRowKeys.map((key) => {
          const entry = draft.homeworkByBook[key] ?? { start: '', end: '' }

          return (
            <div key={key} className="flex flex-col gap-1.5">
              <p className="text-body font-medium text-foreground">{key}</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={entry.start}
                  onChange={(event) => handleHomeworkFieldChange(key, 'start', event.target.value)}
                  placeholder="시작번호"
                  className={numberInputClassName}
                />
                <span className="text-body text-foreground-secondary">~</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={entry.end}
                  onChange={(event) => handleHomeworkFieldChange(key, 'end', event.target.value)}
                  placeholder="끝번호"
                  className={numberInputClassName}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default StudentJournalEntry
