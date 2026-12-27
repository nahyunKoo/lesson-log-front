import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeftIcon, CopyIcon, DeleteIcon, EditIcon } from '../../components/common/icons'
import { ClassFlower } from '../../components/flower/ClassFlower'
import { JournalTextSection } from '../../components/journal/JournalTextSection'
import { BottomBar } from '../../components/layout/BottomBar'
import { BottomBarPrimaryButton } from '../../components/layout/BottomBarPrimaryButton'
import { BottomBarSecondaryButton } from '../../components/layout/BottomBarSecondaryButton'
import { RoundIconButton } from '../../components/layout/RoundIconButton'
import { Screen } from '../../components/layout/Screen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { getGroup } from '../../storage/groupStorage'
import { deleteJournal } from '../../storage/journalStorage'
import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'
import { formatUpdatedAt } from '../../utils/formatJournal'
import { getJournalClassDate } from '../../utils/journalDate'
import { getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import { formatMonthDay } from '../../utils/weekRange'
import { useCopyJournal } from './useCopyJournal'

interface JournalDetailProps {
  journal: Journal
}

function getSubtitle(journal: Journal, group: Group | undefined, classDate: Date): string {
  const weekdayLabel = WEEKDAY_FULL_LABEL_BY_VALUE[getWeekdayOf(classDate)]
  const timeLabel = group?.schedule && `${group.schedule.startTime} – ${group.schedule.endTime}`
  return [weekdayLabel, journal.groupName, timeLabel].filter(Boolean).join(' · ')
}

function getUpdatedAtLabel(updatedAt: string): string | undefined {
  const date = new Date(updatedAt)
  if (Number.isNaN(date.getTime())) return undefined
  return `최종 수정 ${formatUpdatedAt(date)}`
}

export function JournalDetail({ journal }: JournalDetailProps) {
  const navigate = useNavigate()
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const { copy, getLabel } = useCopyJournal(journal)

  const group = getGroup(journal.groupId)
  const classDate = getJournalClassDate(journal)

  const handleDelete = () => {
    deleteJournal(journal.id)
    navigate('/journal')
  }

  return (
    <Screen bottom="bar">
      <div className="rise">
        <ScreenHeader
          back={
            <RoundIconButton label="뒤로가기" onClick={() => navigate('/journal')}>
              <ChevronLeftIcon />
            </RoundIconButton>
          }
          right={
            <div className="flex items-center gap-2">
              <RoundIconButton
                label="일지 수정"
                onClick={() => navigate(`/write/${journal.groupId}?journalId=${journal.id}`)}
              >
                <EditIcon className="h-[18px] w-[18px]" />
              </RoundIconButton>
              <RoundIconButton
                label="일지 삭제"
                tone="danger"
                onClick={() => setIsConfirmingDelete(true)}
              >
                <DeleteIcon className="h-[18px] w-[18px]" />
              </RoundIconButton>
            </div>
          }
          title={formatMonthDay(classDate)}
          subtitle={getSubtitle(journal, group, classDate)}
          flower={<ClassFlower color={group?.color ?? 'lav'} state="bloom" size={48} />}
        />
      </div>

      <JournalTextSection title="제목" text={journal.title} animationDelay="0.05s" />
      <JournalTextSection
        title="본문"
        hint={getUpdatedAtLabel(journal.updatedAt)}
        text={journal.content}
        animationDelay="0.1s"
      />

      <BottomBar>
        {isConfirmingDelete ? (
          <>
            <BottomBarSecondaryButton onClick={() => setIsConfirmingDelete(false)}>
              취소
            </BottomBarSecondaryButton>
            <BottomBarSecondaryButton tone="danger" onClick={handleDelete}>
              정말 삭제
            </BottomBarSecondaryButton>
          </>
        ) : (
          <>
            <BottomBarSecondaryButton
              onClick={() => copy('title')}
              className="flex items-center justify-center gap-1.5"
            >
              <CopyIcon className="h-4 w-4 shrink-0" />
              {getLabel('title', '제목 복사')}
            </BottomBarSecondaryButton>
            <BottomBarPrimaryButton
              onClick={() => copy('content')}
              className="flex items-center justify-center gap-1.5"
            >
              <CopyIcon className="h-4 w-4 shrink-0" />
              {getLabel('content', '본문 복사')}
            </BottomBarPrimaryButton>
          </>
        )}
      </BottomBar>
    </Screen>
  )
}
