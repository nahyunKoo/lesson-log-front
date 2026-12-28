import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { Button } from '../components/common/Button'
import { Toast } from '../components/common/Toast'
import { readNotice } from '../utils/notice'
import { runUndo } from './runUndo'

const TOAST_MS = 2500
const UNDO_TOAST_MS = 5000

export function NoticeToast() {
  const location = useLocation()
  const { pathname, search } = location
  const state = location.state as object | null
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const notice = readNotice(location.state)
  const undo = notice?.undo
  const isShown = notice !== null
  const duration = undo ? UNDO_TOAST_MS : TOAST_MS

  const dismiss = useCallback(() => {
    const rest = { ...state, notice: undefined }
    void navigate(pathname + search, { replace: true, state: rest })
  }, [navigate, pathname, search, state])

  const undoing = useMutation({
    mutationFn: runUndo,
    onSuccess: async () => {
      await queryClient.invalidateQueries()
      dismiss()
    },
  })

  // 화면이 그대로여도 새 알림이면 시간을 다시 잰다.
  useEffect(() => {
    if (!isShown) return
    const timer = window.setTimeout(dismiss, duration)
    return () => window.clearTimeout(timer)
  }, [location.key, isShown, duration, dismiss])

  return (
    <Toast
      message={undoing.isError ? '되돌리지 못했어요' : (notice?.message ?? null)}
      action={
        undo && (
          <Button
            variant="text"
            className="pointer-events-auto shrink-0"
            disabled={undoing.isPending}
            onClick={() => undoing.mutate(undo)}
          >
            되돌리기
          </Button>
        )
      }
    />
  )
}
