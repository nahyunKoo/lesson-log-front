import { useState } from 'react'

import { Button } from '../../components/common/Button'
import { PlusIcon } from '../../components/common/icons'
import { ListFallback } from '../../components/common/ListFallback'
import { StateMessage } from '../../components/common/StateMessage'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { StudentLink } from '../../components/student/StudentLink'
import { StudentSearchBar } from '../../components/student/StudentSearchBar'
import { STUDENT_LIST } from '../../utils/backPath'
import { getCommonGrade } from '../../utils/studentGrade'
import { EMPTY_SEARCH, formatGroupNames, listStudentSections } from '../../utils/studentList'
import { useGroupList } from '../useGroupList'
import { useStudentList } from '../useStudentList'
import { NewStudent } from './NewStudent'

export function StudentListTab() {
  const groupList = useGroupList()
  const studentList = useStudentList()
  const [search, setSearch] = useState(EMPTY_SEARCH)
  const [isAdding, setIsAdding] = useState(false)
  const { message, showToast } = useToast()
  const { groups } = groupList
  const { students } = studentList

  if (!groups || !students) {
    return (
      <ListFallback
        errorMessage="학생 목록을 불러오지 못했어요."
        isError={groupList.isError || studentList.isError}
        onRetry={() => {
          groupList.reload()
          studentList.reload()
        }}
      />
    )
  }

  const sections = listStudentSections(students, { ...search, memberIds: [] })
  const count = sections.reduce((sum, section) => sum + section.students.length, 0)

  return (
    <>
      <StudentSearchBar search={search} onChange={setSearch} />
      <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">학생 {count}명</h2>
        <Button variant="text" className="gap-1 text-ui-body" onClick={() => setIsAdding(true)}>
          <PlusIcon className="h-[18px] w-[18px]" />
          신규 학생
        </Button>
      </div>
      {count === 0 && <StateMessage message="찾는 학생이 없어요." />}
      {sections.map((section) => (
        <section key={section.title} aria-label={section.title}>
          <h3 className="px-5 pt-3 pb-0.5 text-ui-body font-semibold text-ui-ink-sub">
            {section.title}
          </h3>
          {section.students.map((student) => (
            <StudentLink
              key={student.id}
              student={student}
              note={formatGroupNames(groups, student.id)}
              backTo={STUDENT_LIST}
            />
          ))}
        </section>
      ))}
      {isAdding && (
        <NewStudent
          firstName={search.query.trim()}
          firstGrade={search.grade || getCommonGrade([])}
          groups={groups}
          students={students}
          onAdded={({ name }) => {
            setSearch({ query: name, grade: '' })
            setIsAdding(false)
            showToast(`${name} 학생을 등록했어요`)
          }}
          onClose={() => setIsAdding(false)}
        />
      )}
      <Toast message={message} />
    </>
  )
}
