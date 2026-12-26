import type { Group } from '../../types/group'
import { Bud } from '../flower/Bud'
import { Card } from '../layout/Card'
import { Section } from '../layout/Section'

interface GroupPickerProps {
  groups: Group[]
  onSelect: (groupId: string) => void
}

export function GroupPicker({ groups, onSelect }: GroupPickerProps) {
  return (
    <Section title="그룹 선택">
      <div className="flex flex-col gap-lg-section">
        {groups.length === 0 ? (
          <Card size="sm">
            <p className="text-lg-sm font-semibold text-lg-ink-faint">만들어둔 그룹이 없어요</p>
          </Card>
        ) : (
          groups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => onSelect(group.id)}
              className="lg-card flex items-center gap-3 rounded-lg-sm p-3.5 text-left"
            >
              <Bud color={group.color ?? 'lav'} size={32} animate={false} />
              <span className="text-lg-md font-bold text-lg-ink">{group.name}</span>
            </button>
          ))
        )}
      </div>
    </Section>
  )
}
