import { Link } from 'react-router-dom'
import ClassFlower from '../flower/ClassFlower'
import Card from '../layout/Card'
import { getGroup } from '../../storage/groupStorage'
import type { Journal } from '../../types/journal'
import { getJournalStudentNames } from '../../utils/journalDisplay'

interface JournalCardProps {
  journal: Journal
}

// design-spec.md 5-4 ②: 작성 완료 줄 — Card sm, 높이 58, 가로 배치.
// [핀 꽃 30px] + 시간 16/800(폭 46) + 반 이름 15/700 + 학생 13 + 오른쪽 "✓ 완료".
function JournalCard({ journal }: JournalCardProps) {
  const group = getGroup(journal.groupId)
  const color = group?.color ?? 'lav'
  const timeLabel = group?.schedule?.startTime ?? ''
  const studentNames = getJournalStudentNames(journal)

  return (
    <Link to={`/journal/${journal.id}`} className="block">
      <Card size="sm" className="min-h-[58px] justify-center">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            <ClassFlower color={color} state="bloom" size={30} />
          </div>
          <span className="w-[46px] shrink-0 text-lg-lg font-extrabold text-lg-ink">
            {timeLabel}
          </span>
          <span className="shrink-0 text-lg-md font-bold text-lg-ink">{journal.groupName}</span>
          <span className="min-w-0 flex-1 truncate text-lg-sm text-lg-ink-faint">
            {studentNames}
          </span>
          <span className="shrink-0 text-lg-xs font-bold text-lg-ink-faint">✓ 완료</span>
        </div>
      </Card>
    </Link>
  )
}

export default JournalCard
