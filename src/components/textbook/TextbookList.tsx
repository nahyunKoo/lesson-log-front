import { useState } from 'react'
import { Link } from 'react-router-dom'

import type { Group } from '../../types/group'
import type { Textbook } from '../../types/textbook'
import { formatGroupsUsing, listTextbookSections } from '../../utils/textbookList'
import { AddLink } from '../common/AddLink'
import { SearchField } from '../common/SearchField'
import { StateMessage } from '../common/StateMessage'

interface TextbookListProps {
  textbooks: Textbook[]
  groups: Group[]
}

export function TextbookList({ textbooks, groups }: TextbookListProps) {
  const [query, setQuery] = useState('')
  const sections = listTextbookSections(textbooks, query)
  const count = sections.reduce((sum, section) => sum + section.textbooks.length, 0)

  return (
    <>
      <div className="flex px-5 pt-3.5">
        <SearchField placeholder="교재 이름" value={query} onChange={setQuery} />
      </div>
      <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">교재 {count}권</h2>
        <AddLink to="/group/textbook/new">신규 교재</AddLink>
      </div>
      {count === 0 && (
        <StateMessage message={query ? '찾는 교재가 없어요.' : '아직 교재가 없어요.'} />
      )}
      {sections.map((section) => (
        <section key={section.title} aria-label={section.title}>
          <h3 className="px-5 pt-3 pb-0.5 text-ui-body font-semibold text-ui-ink-sub">
            {section.title}
          </h3>
          {section.textbooks.map(({ id, name, units }) => (
            <Link
              key={id}
              to={`/group/textbook/${id}`}
              className="flex min-h-15 items-center gap-3 border-b border-ui-line px-5 py-2 active:bg-ui-press"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ui-control font-semibold">{name}</span>
                <span className="block truncate text-ui-note text-ui-ink-sub">
                  {formatGroupsUsing(groups, name)}
                </span>
              </span>
              <span
                className={`shrink-0 text-ui-note ${units.length > 0 ? 'text-ui-ink-sub' : 'font-semibold text-ui-late'}`}
              >
                {units.length > 0 ? `단원 ${units.length}개` : '목차 없음'}
              </span>
            </Link>
          ))}
        </section>
      ))}
    </>
  )
}
