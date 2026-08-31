import { Link } from 'react-router-dom'

interface CircularAddButtonProps {
  to: string
  ariaLabel: string
}

function CircularAddButton({ to, ariaLabel }: CircularAddButtonProps) {
  return (
    <Link
      to={to}
      aria-label={ariaLabel}
      className="fixed bottom-20 right-4 z-10 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white active:bg-primary-pressed"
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
  )
}

export default CircularAddButton
