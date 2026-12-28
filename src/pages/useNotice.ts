import { useLocation, useNavigate } from 'react-router-dom'

import type { Notice } from '../utils/notice'

export function useNotice(): (notice: Notice) => void {
  const location = useLocation()
  const navigate = useNavigate()

  return (notice) => {
    void navigate(location.pathname + location.search, {
      replace: true,
      state: { ...(location.state as object | null), notice },
    })
  }
}
