import { useEffect, useState } from 'react'

import logo from '../../assets/logo_v5.png'

type ContentPhase = 'enter' | 'show' | 'hide' | 'done'

export function SplashScreen() {
  const [contentPhase, setContentPhase] = useState<ContentPhase>('enter')

  useEffect(() => {
    const toShow = window.setTimeout(() => setContentPhase('show'), 20)
    const toHide = window.setTimeout(() => setContentPhase('hide'), 1200)
    const toDone = window.setTimeout(() => setContentPhase('done'), 1600)

    return () => {
      window.clearTimeout(toShow)
      window.clearTimeout(toHide)
      window.clearTimeout(toDone)
    }
  }, [])

  if (contentPhase === 'done') return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-primary">
      <div
        className={`flex flex-col items-center gap-4 -translate-y-4 transition-opacity duration-[400ms] ease-in-out ${
          contentPhase === 'show' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img src={logo} alt="Lesson Log" className="h-[170px] w-[170px] object-contain" />
        {/* logo_v5.png 아래쪽에 빈 여백이 약 20px 있어 글자를 끌어올린다. */}
        <p className="font-brand -mt-8 text-headline font-medium tracking-wide text-primary-wash">
          Lesson Log
        </p>
      </div>
    </div>
  )
}
