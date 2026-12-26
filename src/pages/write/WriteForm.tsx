import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeftIcon, EyeIcon } from '../../components/common/icons'
import { Bud } from '../../components/flower/Bud'
import { BottomBar } from '../../components/layout/BottomBar'
import { BottomBarPrimaryButton } from '../../components/layout/BottomBarPrimaryButton'
import { BottomBarSecondaryButton } from '../../components/layout/BottomBarSecondaryButton'
import { Card } from '../../components/layout/Card'
import { Chip } from '../../components/layout/Chip'
import { RoundIconButton } from '../../components/layout/RoundIconButton'
import { Screen } from '../../components/layout/Screen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Section } from '../../components/layout/Section'
import { SegmentedPills } from '../../components/layout/SegmentedPills'
import { GroupPicker } from '../../components/write/GroupPicker'
import { JournalPreviewSheet } from '../../components/write/JournalPreviewSheet'
import { StudentJournalEntry } from '../../components/write/StudentJournalEntry'
import { getGroups } from '../../storage/groupStorage'
import type { Group } from '../../types/group'
import { isEntryWritten } from '../../utils/journalEntries'
import { formatFullDateWithWeekday } from '../../utils/weekRange'
import { useWriteForm } from './useWriteForm'

interface WriteFormProps {
  groupId?: string
}

function getSubtitle(group: Group, classDate: Date): string {
  const dateLabel = formatFullDateWithWeekday(classDate)
  if (!group.schedule) return dateLabel
  return `${dateLabel} · ${group.schedule.startTime} – ${group.schedule.endTime}`
}

export function WriteForm({ groupId }: WriteFormProps) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const [groups] = useState(getGroups)
  const form = useWriteForm(groupId)
  const { group, entries, selectedStudentId, missingProgressNames } = form

  const students = group?.students ?? []
  const studentIndex = students.findIndex((student) => student.id === selectedStudentId)
  const selectedStudent = students[studentIndex]
  const selectedEntry = entries.find((entry) => entry.studentId === selectedStudentId)
  const nextStudent = studentIndex >= 0 ? students[studentIndex + 1] : undefined
  const headerTitle = group?.name ?? (groupId ? '그룹을 찾을 수 없어요' : '그룹을 선택하세요')

  const handleBack = () => {
    navigate(form.editingJournal ? `/journal/${form.editingJournal.id}` : '/journal')
  }

  const handleSelectGroup = (nextGroupId: string) => {
    navigate(`/write/${nextGroupId}${search}`, { replace: true })
  }

  return (
    <>
      <Screen bottom={group ? 'bar' : 'none'}>
        <div className="rise">
          <ScreenHeader
            back={
              <RoundIconButton label="뒤로가기" onClick={handleBack}>
                <ChevronLeftIcon />
              </RoundIconButton>
            }
            right={
              group && (
                <Chip dotColor="var(--color-lg-dot-pending)" dotShadow="var(--lg-dot-pending-ring)">
                  {entries.filter(isEntryWritten).length} / {students.length} 작성
                </Chip>
              )
            }
            title={headerTitle}
            subtitle={group && getSubtitle(group, form.classDate)}
            flower={group && <Bud color={group.color ?? 'lav'} size={48} />}
          />
        </div>

        {!group && (
          <div className="mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
            {groupId ? (
              <Card size="sm">
                <p className="text-lg-sm font-semibold text-lg-ink-faint">그룹을 찾을 수 없어요</p>
              </Card>
            ) : (
              <GroupPicker groups={groups} onSelect={handleSelectGroup} />
            )}
          </div>
        )}

        {group && (
          <>
            <div className="mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
              <SegmentedPills
                options={students.map((student) => ({ value: student.id, label: student.name }))}
                value={selectedStudentId}
                onChange={form.selectStudent}
              />
            </div>

            <div className="mt-lg-section rise" style={{ animationDelay: '0.1s' }}>
              {selectedStudent && selectedEntry && (
                <Card size="md">
                  <StudentJournalEntry
                    student={selectedStudent}
                    draft={selectedEntry}
                    onChange={form.changeEntry}
                  />
                </Card>
              )}
            </div>

            <div className="rise" style={{ animationDelay: '0.16s' }}>
              <Section title="반 전체 메모">
                <textarea
                  value={form.note}
                  onChange={(event) => form.changeNote(event.target.value)}
                  placeholder="예: 다음 주 화요일 휴강"
                  rows={3}
                  className="lg-field h-[84px] w-full resize-none rounded-lg-cell px-4 py-3 text-base text-lg-ink placeholder:text-lg-ink-disabled"
                />
              </Section>
            </div>

            {missingProgressNames.length > 0 && (
              <div className="mt-lg-section-gap">
                <p className="text-lg-sm font-bold text-lg-danger">
                  {missingProgressNames.join(', ')} 학생의 진도를 입력해주세요.
                </p>
              </div>
            )}
          </>
        )}
      </Screen>

      {group && (
        <BottomBar>
          {nextStudent ? (
            <>
              <BottomBarSecondaryButton
                onClick={form.openPreview}
                className="flex items-center justify-center gap-1.5"
              >
                <EyeIcon className="h-4 w-4 shrink-0" />
                미리보기
              </BottomBarSecondaryButton>
              <BottomBarPrimaryButton onClick={() => form.selectStudent(nextStudent.id)}>
                {`${nextStudent.name} 쓰기 →`}
              </BottomBarPrimaryButton>
            </>
          ) : (
            <BottomBarPrimaryButton onClick={form.openPreview}>미리보기</BottomBarPrimaryButton>
          )}
        </BottomBar>
      )}

      <JournalPreviewSheet
        preview={form.preview}
        onClose={form.closePreview}
        onSave={form.saveJournal}
      />
    </>
  )
}
