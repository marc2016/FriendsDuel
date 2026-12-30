import { createContext, useContext, useEffect } from 'react'
import { useMediaQuery } from '@/lib/useWideScreen'
import { startStage3d, useStage3d } from '@/looks/stage3d/engine'
import type { SceneName } from '@/looks/stage3d/stageState'

/** Whether this screen has the look 3D-Show, which draws everything else like Trickfilm. */
export const Stage3dChosenContext = createContext(false)

// Television, PC and tablet. Phones keep Trickfilm, also when they lie on their side.
export const LARGE = '(min-width: 48rem) and (min-height: 30rem)'

/** Whether Godot draws this game on the wall here, so that controls inside the wall are unseen. */
export function useDrawnByGodot(roundType: string) {
  const studio = useStage3dScene('studio')
  return useStage3d().games.includes(roundType) && studio
}

/** Whether Godot draws this scene here. Starts the engine where the look asks for it. */
export function useStage3dScene(scene: SceneName) {
  const chosen = useContext(Stage3dChosenContext)
  const wanted = useMediaQuery(LARGE) && chosen
  const { status, scenes } = useStage3d()
  useEffect(() => {
    if (wanted) startStage3d()
  }, [wanted])
  return wanted && status === 'ready' && scenes.includes(scene)
}
