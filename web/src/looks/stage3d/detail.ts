import { useEffect, useSyncExternalStore } from 'react'
import type { StageDetail } from '@/looks/stage3d/stageState'

const NOTHING: StageDetail = {}

let detail = NOTHING
const watchers = new Set<() => void>()

function change(next: StageDetail) {
  if (JSON.stringify(next) === JSON.stringify(detail)) return
  detail = next
  watchers.forEach((watcher) => watcher())
}

/**
 * Tells the 3D show what only the view of a game on this device knows and Godot has to draw, such as
 * the place chosen for a tower. The board reads it as `detail`. Without the 3D show it does nothing.
 */
export function useStage3dDetail(next: StageDetail) {
  useEffect(() => change(next))
  useEffect(() => () => change(NOTHING), [])
}

function watch(watcher: () => void) {
  watchers.add(watcher)
  return () => {
    watchers.delete(watcher)
  }
}

export function useDetailForStage3d() {
  return useSyncExternalStore(watch, () => detail)
}
