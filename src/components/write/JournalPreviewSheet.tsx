import type { FormattedJournal } from '../../types/journal'
import { BottomBarPrimaryButton } from '../layout/BottomBarPrimaryButton'
import { BottomBarSecondaryButton } from '../layout/BottomBarSecondaryButton'
import { Card } from '../layout/Card'
import { Section } from '../layout/Section'
import { Sheet } from '../layout/Sheet'

interface JournalPreviewSheetProps {
  preview: FormattedJournal | null
  onClose: () => void
  onSave: () => void
}

export function JournalPreviewSheet({ preview, onClose, onSave }: JournalPreviewSheetProps) {
  if (!preview) return null

  return (
    <Sheet
      onClose={onClose}
      header={
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-card-title font-extrabold text-lg-ink">미리보기</h2>
          <span className="pt-1 text-lg-sm font-bold text-lg-ink-faint">
            보내는 그대로 저장돼요
          </span>
        </div>
      }
      footer={
        <div className="flex items-center gap-1">
          <BottomBarSecondaryButton onClick={onClose}>고치기</BottomBarSecondaryButton>
          <BottomBarPrimaryButton onClick={onSave}>✓ 일지 저장</BottomBarPrimaryButton>
        </div>
      }
    >
      <Section title="제목">
        <Card size="md">
          <p className="text-subhead leading-[1.65] text-lg-ink">{preview.title}</p>
        </Card>
      </Section>

      <Section title="본문">
        <Card size="md">
          <pre className="whitespace-pre-wrap break-words font-sans text-subhead leading-[1.65] text-lg-ink">
            {preview.body}
          </pre>
        </Card>
      </Section>
    </Sheet>
  )
}
