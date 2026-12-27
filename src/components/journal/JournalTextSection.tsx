import { Card } from '../layout/Card'
import { Section } from '../layout/Section'

interface JournalTextSectionProps {
  title: string
  hint?: string
  text: string
  animationDelay: string
}

export function JournalTextSection({ title, hint, text, animationDelay }: JournalTextSectionProps) {
  return (
    <Section title={title} hint={hint}>
      <div className="rise" style={{ animationDelay }}>
        <Card size="md">
          <p
            className="whitespace-pre-wrap break-words text-lg-md text-lg-ink"
            style={{ lineHeight: 1.65 }}
          >
            {text}
          </p>
        </Card>
      </div>
    </Section>
  )
}
