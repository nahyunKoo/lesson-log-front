interface EmptyStateProps {
  title: string
  description: string
}

// Bumpy speech-bubble outline that hugs the empty-state text. Stretches
// with the text box (preserveAspectRatio="none"), so it always frames the
// two lines regardless of exact rendered size.
const CLOUD_PATH =
  'M30,80 C10,75 8,50 28,42 C20,22 55,10 85,20 C95,5 140,3 155,18 C185,2 220,10 225,30 ' +
  'C255,25 270,50 250,65 C265,80 250,98 225,92 C210,105 170,108 150,95 C120,108 70,105 50,95 ' +
  'C25,100 15,90 30,80 Z'

function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <div className="relative flex flex-col items-center gap-1 px-20 py-[45px] text-center">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full text-primary"
          viewBox="0 0 280 110"
          preserveAspectRatio="none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="5 5"
        >
          <path d={CLOUD_PATH} />
        </svg>
        <p className="relative whitespace-nowrap text-body font-semibold text-heading">{title}</p>
        <p className="relative whitespace-nowrap text-subhead text-foreground-secondary">
          {description}
        </p>
      </div>
    </div>
  )
}

export default EmptyState
