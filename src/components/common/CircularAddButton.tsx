import { Link } from 'react-router-dom'

interface CircularAddButtonProps {
  to: string
  ariaLabel: string
  label: string
}

function CircularAddButton({ to, ariaLabel, label }: CircularAddButtonProps) {
  return (
    <div className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 z-10 flex flex-col items-end gap-1">
      <span className="text-caption text-foreground-secondary">{label}</span>
      <Link
        to={to}
        aria-label={ariaLabel}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white active:bg-primary-pressed"
      >
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </Link>
    </div>
  )
}

export default CircularAddButton
