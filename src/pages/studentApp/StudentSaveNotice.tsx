import { useSyncExternalStore } from 'react'

import { studentSaveQueue } from '../../api/studentApp'
import { FailureNotice } from '../../components/common/FailureNotice'

export function StudentSaveNotice() {
  const hasFailed = useSyncExternalStore(studentSaveQueue.subscribe, studentSaveQueue.getHasFailed)
  if (!hasFailed) return null

  return (
    <div className="shrink-0 px-5">
      <FailureNotice message="저장하지 못했어요" onRetry={studentSaveQueue.flushQuietly} />
    </div>
  )
}
