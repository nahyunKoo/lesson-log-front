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
    dialog?.focus()
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    const dialog = ref.current
    const closeFromOutside = ({ target, clientY }: MouseEvent) => {
      if (dialog && target === dialog && clientY < dialog.getBoundingClientRect().top) onClose()
    }
    dialog?.addEventListener('click', closeFromOutside)
    return () => dialog?.removeEventListener('click', closeFromOutside)
  }, [onClose])

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[80dvh] w-full max-w-[480px] rounded-t-[20px] bg-white px-5 pt-6 pb-[max(16px,env(safe-area-inset-bottom))] text-ui-ink outline-none backdrop:bg-ui-scrim"
    >
      <h2 className="text-ui-section font-bold">{title}</h2>
      {children}
      <button type="button" onClick={onClose} className="sr-only focus:not-sr-only">
        창 닫기
      </button>
    </dialog>
  )
}
