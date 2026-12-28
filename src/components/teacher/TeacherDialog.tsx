import type { ReactNode } from 'react'

import { Dialog } from '../common/Dialog'

interface TeacherDialogProps {
  name: string
  groupNames: string
  children: ReactNode
  onClose: () => void
}

export function TeacherDialog({ name, groupNames, children, onClose }: TeacherDialogProps) {
  return (
    <Dialog title={`${name} 선생님`} onClose={onClose}>
      <p className="mt-1 mb-3 text-ui-body text-ui-ink-sub">{groupNames}</p>
      {children}
    </Dialog>
  )
}
