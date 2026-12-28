import type { Lesson } from '../../types/lesson'
import type { BackTarget } from '../../utils/backPath'
import { LinkButton } from '../common/LinkButton'
import { StateMessage } from '../common/StateMessage'
import { SceneScreen } from '../layout/SceneScreen'

interface EmptyLessonProps {
  lesson: Lesson
  backTo: BackTarget
}

export function EmptyLesson({ lesson, backTo }: EmptyLessonProps) {
  return (
    <SceneScreen
      title={lesson.groupName}
      backTo={backTo}
      place={lesson.place}
      students={[]}
      footer={<LinkButton to={`/group/${lesson.groupId}/edit?step=students`}>학생 추가</LinkButton>}
    >
      <StateMessage message="아직 학생이 없어요." />
    </SceneScreen>
  )
}
