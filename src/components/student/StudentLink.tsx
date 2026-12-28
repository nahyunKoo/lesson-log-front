import { Link } from 'react-router-dom'

import type { StudentProfile } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'
import { CoinAmount } from '../coin/CoinAmount'
import { StudentSummary } from './StudentSummary'

interface StudentLinkProps {
  student: StudentProfile
  note: string
  backTo: BackTarget
}

export function StudentLink({ student, note, backTo }: StudentLinkProps) {
  return (
    <Link
      to={`/group/student/${student.id}`}
      state={{ back: backTo }}
      className="flex min-h-15 items-center gap-2.5 px-5 py-2 active:bg-ui-press"
    >
      <StudentSummary
        student={student}
        note={
          <>
            {!student.isConnected && (
              <>
                <span className="font-semibold text-ui-late">연결 전</span>,{' '}
              </>
            )}
            {note}
          </>
        }
      />
      <CoinAmount amount={student.coins} />
    </Link>
  )
}
