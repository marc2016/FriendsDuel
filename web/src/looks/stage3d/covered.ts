import { useLayoutEffect, useSyncExternalStore } from 'react'

// There is one canvas for the whole page. A scene that lies over a page, such as the break, takes
// it, and the page below leaves its own backdrop out for as long.
let covers = 0
const watchers = new Set<() => void>()

function change(by: number) {
  covers += by
  watchers.forEach((watcher) => watcher())
}

function watch(watcher: () => void) {
  watchers.add(watcher)
  return () => {
    watchers.delete(watcher)
  }
}

/** For a scene over a page: takes the 3D canvas from the page below while it is there. */
export function useCoverStage3d() {
  useLayoutEffect(() => {
    change(1)
    return () => change(-1)
  }, [])
}

/** Whether a scene over the page has the 3D canvas. */
export function useStage3dCovered() {
  return useSyncExternalStore(watch, () => covers > 0)
}
