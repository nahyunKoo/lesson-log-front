interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-5 bottom-[calc(92px+env(safe-area-inset-bottom))] z-20 flex justify-center"
    >
      {message && (
        <p className="rounded-ui border border-ui-line bg-white px-4 py-3 text-ui-body font-semibold break-keep text-ui-ink shadow-lg">
          {message}
        </p>
      )}
    </div>
  )
}
