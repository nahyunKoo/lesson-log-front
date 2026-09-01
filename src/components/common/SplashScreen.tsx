import { useEffect, useState } from 'react'
import logo from '../../assets/logo_v5.png'

type ContentPhase = 'enter' | 'show' | 'hide' | 'done'

// Self-contained: mounts once at app start, then fades itself out and
// unmounts — no state needs to live in the caller. The #2f7d68 background is
// always fully opaque for as long as this is mounted (it never fades) so it
// can never let anything underneath show through — only the logo/text
// content fades in, holds, then fades out on top of it.
function SplashScreen() {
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
        {/* logo_v5.png has ~20px of transparent padding baked in below the
            drawn mark, so the flex gap alone reads wider than it is — pull
            the text up to compensate without touching the image. */}
        <p className="font-brand -mt-8 text-headline font-medium tracking-wide text-primary-wash">
          Lesson Log
        </p>
      </div>
    </div>
  )
}

export default SplashScreen
