import type { UnitDraft } from '../../utils/textbookForm'
import { fieldClassName } from '../common/fieldStyles'
import { CloseIcon } from '../common/icons'
import { PageField } from '../common/PageField'

const COLUMNS = 'grid grid-cols-[minmax(0,1fr)_72px_44px] items-center gap-1.5'

interface UnitRowsProps {
  units: UnitDraft[]
  onChange: (units: UnitDraft[]) => void
}

export function UnitRows({ units, onChange }: UnitRowsProps) {
  const change = (id: string, changed: Partial<UnitDraft>) =>
    onChange(units.map((unit) => (unit.id === id ? { ...unit, ...changed } : unit)))

  return (
    <>
      <div aria-hidden="true" className={`${COLUMNS} mb-0.5 text-ui-note text-ui-ink-sub`}>
        <span>단원</span>
        <span className="text-center">시작 쪽</span>
      </div>
      <ul className="flex flex-col gap-2">
        {units.map(({ id, name, startPage }, index) => (
          <li key={id} className={COLUMNS}>
            <input
              type="text"
              aria-label={`${index + 1}번째 단원`}
              autoComplete="off"
              value={name}
              onChange={(event) => change(id, { name: event.target.value })}
              className={`${fieldClassName} px-3`}
            />
            <PageField
              label={`${index + 1}번째 시작 쪽`}
              value={startPage}
              isInvalid={false}
              onChange={(page) => change(id, { startPage: page })}
            />
            <button
              type="button"
              aria-label={`${name || `${index + 1}번째 단원`} 삭제`}
              onClick={() => onChange(units.filter((unit) => unit.id !== id))}
              className="flex h-11 w-11 items-center justify-center rounded-ui text-ui-ink-sub active:bg-ui-press"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
