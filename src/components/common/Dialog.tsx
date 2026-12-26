import { type ReactNode, useEffect, useRef } from 'react'

interface DialogProps {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[80dvh] w-full max-w-[480px] rounded-t-[20px] bg-white px-5 pt-6 pb-[max(16px,env(safe-area-inset-bottom))] text-ui-ink backdrop:bg-ui-scrim"
    >
      <h2 className="text-ui-title font-bold">{title}</h2>
      {children}
    </dialog>
  )
}
