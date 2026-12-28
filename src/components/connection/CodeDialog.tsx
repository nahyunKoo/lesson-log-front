import type { ReactNode } from 'react'

import { Button } from '../common/Button'
import { CopyButton } from '../common/CopyButton'
import { Dialog } from '../common/Dialog'

interface CodeDialogProps {
  title: string
  code: string
  description: string
  message: string
  children?: ReactNode
  onClose: () => void
}

export function CodeDialog({
  title,
  code,
  description,
  message,
  children,
  onClose,
}: CodeDialogProps) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="mt-3 rounded-ui bg-ui-accent-wash py-3.5 text-center text-[26px] font-bold tracking-[4px] tabular-nums select-text">
        {code}
      </p>
      <p className="mt-2.5 text-ui-body text-ui-ink-sub">{description}</p>
      <div className="mt-6 flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          닫기
        </Button>
        <CopyButton label="코드 복사" className="flex-1" text={message} />
      </div>
      {children}
    </Dialog>
  )
}
