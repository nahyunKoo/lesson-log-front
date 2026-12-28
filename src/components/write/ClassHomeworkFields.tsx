import { useState } from 'react'

import type { HomeworkItem } from '../../types/lesson'
import type { Textbook } from '../../types/textbook'
import { changeStartPage, isPageReversed } from '../../utils/homeworkPlan'
import { findTextbook, findUnitAt, findUnitStartPage } from '../../utils/textbookUnits'
import { SelectField } from '../common/SelectField'
import { TextField } from '../common/TextField'
import { PageRange } from './PageRange'

interface ClassHomeworkFieldsProps {
  item: HomeworkItem
  textbooks: Textbook[]
  pageCount: number
  onChange: (item: HomeworkItem) => void
}

export function ClassHomeworkFields({
  item,
  textbooks,
  pageCount,
  onChange,
}: ClassHomeworkFieldsProps) {
  // 이름을 치는 동안에도 입력칸이 남도록 처음 이름이 비었는지로만 정한다.
  const [isNameEditable] = useState(item.kind === 'print' || item.title === '')
  const textbook = findTextbook(textbooks, item.title)

  return (
    <div className="mt-3 flex flex-col gap-3">
      {isNameEditable && (
        <TextField
          label="이름"
          autoComplete="off"
          enterKeyHint="done"
          value={item.title}
          onChange={(event) => onChange({ ...item, title: event.target.value })}
        />
      )}
      {textbook && textbook.units.length > 0 && (
        <SelectField
          label="단원"
          value={findUnitAt(textbook, item.startPage)?.name ?? ''}
          options={textbook.units.map(({ name }) => ({ value: name, label: name }))}
          onChange={(name) =>
            onChange(changeStartPage(item, findUnitStartPage(textbook, name), pageCount))
          }
        />
      )}
      {item.kind === 'book' && (
        <div>
          <p className="mb-2 text-ui-body font-semibold">쪽</p>
          <PageRange item={item} pageCount={pageCount} onChange={onChange} />
          {isPageReversed(item) && (
            <p className="mt-1 text-ui-note text-ui-danger">끝 쪽이 시작 쪽보다 앞이에요.</p>
          )}
        </div>
      )}
    </div>
  )
}
