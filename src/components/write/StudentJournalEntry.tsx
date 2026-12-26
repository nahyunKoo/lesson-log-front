import Field from '../layout/Field'
import SegmentedPills from '../layout/SegmentedPills'
import type { Student } from '../../types/group'
import type { StudentJournalEntryDraft } from '../../types/journal'
import {
  getHomeworkRowKeys,
  HOMEWORK_STATUS_OPTIONS,
  PRINT_HOMEWORK_KEY,
} from '../../utils/journalOptions'

interface StudentJournalEntryProps {
  student: Student
  draft: StudentJournalEntryDraft
  onChange: (draft: StudentJournalEntryDraft) => void
}

// design-spec.md 5-8: 학생 입력 카드 안쪽 내용(카드 자체는 WritePage가 Card md로
// 감싼다) — 숙제 상태 → 진도 → 숙제 낸 범위. 작은 제목은 13/700 ink-faint.
function StudentJournalEntry({ student, draft, onChange }: StudentJournalEntryProps) {
  const isAbsent = draft.homeworkStatus === 'absent'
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
    <>
      <div>
        <p className="mb-2 text-lg-sm font-bold text-lg-ink-faint">숙제</p>
        <SegmentedPills
          options={HOMEWORK_STATUS_OPTIONS}
          value={draft.homeworkStatus}
          onChange={(homeworkStatus) => onChange({ ...draft, homeworkStatus })}
        />
        {isAbsent && (
          <p className="mt-2 text-lg-xs text-lg-ink-faint">
            결석 처리되어 진도·숙제는 입력하지 않습니다.
          </p>
        )}
      </div>

      {!isAbsent && (
        <div>
          <p className="mb-2 text-lg-sm font-bold text-lg-ink-faint">진도</p>
          <Field
            value={draft.progressUnit}
            onChange={(event) => onChange({ ...draft, progressUnit: event.target.value })}
            placeholder="단원 · 예: 이차방정식"
          />
        </div>
      )}

      {!isAbsent && (
        <div>
          <p className="mb-2 text-lg-sm font-bold text-lg-ink-faint">숙제 낸 범위</p>
          <div className="flex flex-col gap-2.5">
            {homeworkRowKeys.map((key) => {
              const entry = draft.homeworkByBook[key] ?? { start: '', end: '' }
              const isPrintRow = key === PRINT_HOMEWORK_KEY

              return (
                <div
                  key={key}
                  className={`flex items-center gap-2 ${
                    isPrintRow && !draft.hasPrintHomework ? 'opacity-50' : ''
                  }`}
                >
                  {isPrintRow ? (
                    <label className="flex w-[72px] shrink-0 items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={draft.hasPrintHomework}
                        onChange={(event) =>
                          onChange({ ...draft, hasPrintHomework: event.target.checked })
                        }
                        className="h-4 w-4 shrink-0 accent-[var(--color-lg-accent)]"
                      />
                      <span className="truncate text-lg-sm font-bold text-lg-ink-sub">{key}</span>
                    </label>
                  ) : (
                    <span className="w-[72px] shrink-0 truncate text-lg-sm font-bold text-lg-ink-sub">
                      {key}
                    </span>
                  )}
                  <Field
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={entry.start}
                    onChange={(event) =>
                      handleHomeworkFieldChange(key, 'start', event.target.value)
                    }
                    placeholder="시작"
                    className="w-0 flex-1 text-center"
                  />
                  <span className="shrink-0 text-lg-sm text-lg-ink-faint">~</span>
                  <Field
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={entry.end}
                    onChange={(event) => handleHomeworkFieldChange(key, 'end', event.target.value)}
                    placeholder="끝"
                    className="w-0 flex-1 text-center"
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}

export default StudentJournalEntry
