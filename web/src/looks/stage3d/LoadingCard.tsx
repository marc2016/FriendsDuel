import { useStage3d } from '@/looks/stage3d/engine'
import { TrophyPicture } from '@/looks/trophy/Trophy'

/** Tells that the 3D show is on its way; until it is there, the pages show Trickfilm. */
export function LoadingCard() {
  const { status, loaded = 0 } = useStage3d()
  if (status !== 'loading') return null
  return (
    <div role="status" data-testid="stage3d-loading" className="stage3d-loading">
      <TrophyPicture of="BOTH" className="stage3d-loading-trophy" />
      <div>
        <p>3D-Show wird geladen …</p>
        <div aria-hidden="true" className="stage3d-loading-bar">
          <span style={{ width: `${loaded * 100}%` }} />
        </div>
      </div>
    </div>
  )
}
