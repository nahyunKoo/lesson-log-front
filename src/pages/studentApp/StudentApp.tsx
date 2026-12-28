import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'

// 홈 화면에 추가했을 때 선생님 앱이 아니라 학생 앱이 열리게 한다.
export function StudentApp() {
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!link) return
    const teacherManifest = link.href
    link.href = '/student.webmanifest'
    return () => {
      link.href = teacherManifest
    }
  }, [])

  return <Outlet />
}
