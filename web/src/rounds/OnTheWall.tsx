import type { CSSProperties, ReactNode } from 'react'
import { useWideScreen } from '@/lib/useWideScreen'

type OnTheWallProps = {
  /** The height in rem that the lines around the picture need. */
  rest: number
  /** Draws the picture as large as on the television, or small for a phone. */
  children: (size: 'large' | 'small') => ReactNode
}

/**
 * The picture of a game on the own screen: on a large screen it fills the wall and is drawn as on
 * the television, on a phone it is the small one.
 */
export function OnTheWall({ rest, children }: OnTheWallProps) {
  const wide = useWideScreen()
  if (!wide) return children('small')
  return (
    <div className="picture-on-wall" style={{ '--field-rest': `${rest}rem` } as CSSProperties}>
      {children('large')}
    </div>
  )
}
