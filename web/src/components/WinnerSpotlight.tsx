import { useLayoutEffect, useRef, useState } from 'react'

// The beam lies behind the whole stage like its spotlights and is aimed at the team it shines on.
export function WinnerSpotlight() {
  const aim = useRef<HTMLSpanElement>(null)
  const [beam, setBeam] = useState<{ left: number; width: number }>()

  useLayoutEffect(() => {
    const team = aim.current!.parentElement!
    const aimAtTheTeam = () => {
      const { left, width } = team.getBoundingClientRect()
      setBeam({ left: left + width / 2, width })
    }
    aimAtTheTeam()
    window.addEventListener('resize', aimAtTheTeam)
    return () => window.removeEventListener('resize', aimAtTheTeam)
  }, [])

  return (
    <span ref={aim} data-testid="winner-spotlight" aria-hidden="true" className="winner-backdrop">
      {beam && <span className="winner-spotlight" style={beam} />}
    </span>
  )
}
