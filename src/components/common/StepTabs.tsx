interface StepTabsProps<T extends string> {
  label: string
  steps: { value: T; label: string }[]
  value: T
  isOrdered?: boolean
  onChange: (value: T) => void
}

export function StepTabs<T extends string>({
  label,
  steps,
  value,
  isOrdered = true,
  onChange,
}: StepTabsProps<T>) {
  const currentIndex = steps.findIndex((step) => step.value === value)

  return (
    <nav aria-label={label} className="flex shrink-0 gap-2 px-5">
      {steps.map((step, index) => (
        <button
          key={step.value}
          type="button"
          aria-current={index === currentIndex ? 'step' : undefined}
          onClick={() => onChange(step.value)}
          className={`h-11 flex-1 border-b-3 text-ui-body font-semibold text-ui-ink-sub aria-[current=step]:border-ui-accent aria-[current=step]:text-ui-accent ${
            isOrdered && index < currentIndex ? 'border-ui-accent-soft' : 'border-ui-line'
          }`}
        >
          {step.label}
        </button>
      ))}
    </nav>
  )
}
