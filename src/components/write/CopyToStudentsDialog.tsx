import { useState } from 'react'

import type { LessonStudent } from '../../types/lesson'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'

interface CopyToStudentsDialogProps {
  candidates: LessonStudent[]
  onCopy: (studentIds: string[]) => void
  onClose: () => void
}

export function CopyToStudentsDialog({ candidates, onCopy, onClose }: CopyToStudentsDialogProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((selected) => selected !== id) : [...prev, id],
    )
  }

  return (
    <Dialog title="누구에게 넣을까요?" onClose={onClose}>
      <p className="mt-1 text-ui-body break-keep text-ui-ink-sub">
        {candidates.length > 0
          ? '안 쓴 학생에게 진도와 숙제를 넣어요.'
          : '아직 안 쓴 학생이 없어요.'}
      </p>
      <div className="mt-3">
        {candidates.map(({ id, name }) => (
          <label key={id} className="flex min-h-13 items-center gap-3 border-b border-ui-line">
            <input
              type="checkbox"
              checked={selectedIds.includes(id)}
              onChange={() => toggle(id)}
              className="h-5 w-5 accent-ui-accent"
            />
            <span className="text-ui-control font-semibold">{name}</span>
          </label>
        ))}
      </div>
      <div className="sticky bottom-0 flex gap-2 bg-white pt-4">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          닫기
        </Button>
        {candidates.length > 0 && (
          <Button
            className="flex-1"
            disabled={selectedIds.length === 0}
            onClick={() => onCopy(selectedIds)}
          >
            넣기
          </Button>
        )}
      </div>
    </Dialog>
  )
}
