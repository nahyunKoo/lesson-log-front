import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import { startWithLook } from '../../api/studentApp'
import { MyCharacterScene } from '../../components/character/MyCharacterScene'
import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { ColorPicker } from '../../components/studentApp/ColorPicker'
import { PicturePicker } from '../../components/studentApp/PicturePicker'
import { SHAPE_COLORS } from '../../utils/characterColors'
import {
  DEFAULT_CHOICE,
  FIRST_GIFTS,
  FIRST_SHAPES,
  readUsedCode,
  toFirstLook,
} from '../../utils/firstLook'
import { STUDENT_HOME_KEY } from './useStudentHome'

export function CharacterPage() {
  const code = readUsedCode(useLocation().state)
  const queryClient = useQueryClient()
  const [choice, setChoice] = useState(DEFAULT_CHOICE)
  const look = toFirstLook(choice)
  const start = useMutation({
    mutationFn: startWithLook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: STUDENT_HOME_KEY }),
  })
  const handleStart = () => start.mutate(look)

  return (
    <SceneScreen
      title="내 캐릭터"
      backTo={code ? { path: '/student/start', label: '이전', state: { code } } : null}
      steps={
        <div className="relative h-[min(264px,34dvh)] shrink-0">
          <MyCharacterScene look={look} place={look.place} pixelSize={4} />
        </div>
      }
      footer={
        <>
          {start.isError && <FailureNotice message="시작하지 못했어요" onRetry={handleStart} />}
          <Button disabled={start.isPending} onClick={handleStart}>
            시작
          </Button>
        </>
      }
    >
      <PicturePicker
        title="모양"
        columns={4}
        options={FIRST_SHAPES}
        selectedId={choice.shape}
        onSelect={({ id }) => setChoice({ ...choice, shape: id, color: SHAPE_COLORS[id] })}
      />
      <section className="pt-3.5">
        <h2 className="px-5 text-ui-body font-semibold">색</h2>
        <ColorPicker value={choice.color} onChange={(color) => setChoice({ ...choice, color })} />
      </section>
      <PicturePicker
        title="첫 장식"
        columns={5}
        options={FIRST_GIFTS}
        selectedId={choice.gift.id}
        onSelect={(gift) => setChoice({ ...choice, gift })}
      />
    </SceneScreen>
  )
}
