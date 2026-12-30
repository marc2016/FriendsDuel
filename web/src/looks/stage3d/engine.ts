import { useSyncExternalStore } from 'react'
import type { ShowMoment } from '@/connection/showMoments'
import { rememberQuality, rememberedQuality } from '@/looks/stage3d/quality'
import type { StageState } from '@/looks/stage3d/stageState'

/**
 * The 3D show: the engine Godot in one canvas, which lives as long as the page. The project is in
 * stage3d/, its export in /stage3d/. Until it runs, and where it cannot run, the pages keep
 * the drawing of Trickfilm.
 */

const FOLDER = '/stage3d/'
// Beyond Full HD the pictures cost far more than they gain.
const MOST_PIXELS_ACROSS = 1920

type EngineSettings = {
  canvas: HTMLCanvasElement
  executable: string
  args: string[]
  canvasResizePolicy: number
  focusCanvas: boolean
  onProgress: (loaded: number, total: number) => void
  onExit: () => void
}
type GodotEngine = { startGame(settings: EngineSettings): Promise<void> }

/** What Godot finds on the page, see stage3d/bridge/page.gd. */
type StageBridge = {
  listen(listener: (message: string) => void): void
  tell(type: string, data: string): void
}

declare global {
  interface Window {
    Engine?: new () => GodotEngine
    friendsduelStage?: StageBridge
  }
}

type Stage3dStatus = 'off' | 'loading' | 'ready' | 'failed'
export type Stage3d = {
  status: Stage3dStatus
  /** The scenes of the show that Godot draws, such as `studio`. */
  scenes: string[]
  /** The round types that Godot draws on the wall. */
  games: string[]
  /** While it loads, how much is there, from 0 to 1. */
  loaded?: number
}

type Message =
  | { type: 'state'; state: StageState }
  | { type: 'moment'; moment: ShowMoment }
  /** A playing field at this moment, see fields.ts. */
  | {
      type: 'field'
      game: string
      part: string
      scenery?: object
      picture: Record<string, unknown> | null
    }
  /** The words around a playing field, see writing.ts. */
  | { type: 'writing'; parts: Record<string, unknown>[] }
  | { type: 'sleep' }
  | { type: 'wake' }

const OFF: Stage3d = { status: 'off', scenes: [], games: [] }
const FAILED: Stage3d = { ...OFF, status: 'failed' }

let stage = OFF
let canvas: HTMLCanvasElement | undefined
/** Where the canvas waits, unseen, while no page shows it. */
let wings: HTMLElement | undefined
let godot: ((message: string) => void) | undefined
const watchers = new Set<() => void>()
const handlers = new Map<string, Set<(data: never) => void>>()

function change(next: Stage3d) {
  stage = next
  watchers.forEach((watcher) => watcher())
}

function fail(reason: unknown) {
  if (stage.status === 'failed') return
  console.warn('The 3D show does not run on this device, Trickfilm stays.', reason)
  sendToStage3d({ type: 'sleep' })
  change(FAILED)
}

function hasWebGl2() {
  // jsdom has no canvas and says so loudly.
  if (/jsdom/.test(navigator.userAgent)) return false
  try {
    return document.createElement('canvas').getContext('webgl2') !== null
  } catch {
    return false
  }
}

async function loadEngine() {
  const source = `${FOLDER}stage3d.js`
  // A development server without the export answers with the page itself.
  const { ok, headers } = await fetch(source, { method: 'HEAD' })
  if (!ok || !headers.get('content-type')?.includes('javascript')) {
    throw new Error('The export of stage3d/ is missing: npm run stage3d')
  }
  await new Promise<void>((loaded, failed) => {
    const script = document.createElement('script')
    script.src = source
    script.onload = () => loaded()
    script.onerror = () => failed(new Error(`${source} did not load`))
    document.head.append(script)
  })
  return new window.Engine!()
}

function hear(type: string, data: unknown) {
  if (type === 'ready') {
    if (stage.status === 'loading')
      change({ status: 'ready', ...(data as Omit<Stage3d, 'status'>) })
  } else if (type === 'quality') {
    rememberQuality((data as { level: number }).level)
  } else if (type === 'gaveUp') {
    fail(data)
  }
  handlers.get(type)?.forEach((handler) => handler(data as never))
}

// In steps, so that the page is not drawn anew for every packet.
function onProgress(part: number) {
  const loaded = Math.min(1, Math.floor(part * 20) / 20)
  if (stage.status === 'loading' && stage.loaded !== loaded) change({ ...stage, loaded })
}

/** Loads the engine once; the state tells when it runs or that it cannot. */
export function startStage3d() {
  if (stage.status !== 'off') return
  if (!hasWebGl2()) {
    change(FAILED)
    return
  }
  change({ ...OFF, status: 'loading' })
  const surface = document.createElement('canvas')
  // Godot finds its canvas in the document by this name, so it always stays there.
  surface.id = 'stage3d-canvas'
  surface.width = 1280
  surface.height = 720
  surface.tabIndex = -1
  surface.addEventListener('webglcontextlost', fail)
  canvas = surface
  wings = document.createElement('div')
  wings.hidden = true
  wings.append(surface)
  document.body.append(wings)
  window.friendsduelStage = {
    listen: (listener) => {
      godot = listener
    },
    tell: (type, data) => hear(type, JSON.parse(data)),
  }
  loadEngine()
    .then((engine) =>
      engine.startGame({
        canvas: surface,
        executable: `${FOLDER}stage3d`,
        args: ['--audio-driver', 'Dummy', '--', `quality=${rememberedQuality()}`],
        onProgress: (loaded, total) => {
          if (total > 0) onProgress(loaded / total)
        },
        // The page sizes the canvas, see `sizeStage3d`.
        canvasResizePolicy: 0,
        focusCanvas: false,
        onExit: () => fail('Godot has ended'),
      }),
    )
    .catch(fail)
}

export function sendToStage3d(message: Message) {
  godot?.(JSON.stringify(message))
}

/** Listens to what a scene tells with `Page.tell(type, data)`; returns how to stop. */
export function onStage3d<T>(type: string, handler: (data: T) => void) {
  const known = handlers.get(type) ?? new Set()
  handlers.set(type, known.add(handler))
  return () => {
    known.delete(handler)
  }
}

/** Puts the canvas into an element of the page and wakes the show; returns how to take it away. */
export function showStage3dIn(place: HTMLElement) {
  const surface = canvas!
  place.append(surface)
  sizeStage3d()
  sendToStage3d({ type: 'wake' })
  return () => {
    // A page that came in the meantime may have it already.
    if (surface.parentElement !== place) return
    wings!.append(surface)
    sendToStage3d({ type: 'sleep' })
  }
}

/** Gives the canvas as many pixels as its place on the screen has. */
export function sizeStage3d() {
  if (!canvas?.parentElement) return
  const { clientWidth, clientHeight } = canvas.parentElement
  if (clientWidth === 0 || clientHeight === 0) return
  const scale = Math.min(window.devicePixelRatio || 1, MOST_PIXELS_ACROSS / clientWidth)
  const width = Math.round(clientWidth * scale)
  const height = Math.round(clientHeight * scale)
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
}

/** Where the canvas is on the page, if a page shows it. */
export function canvasBox() {
  return canvas?.isConnected && canvas.parentElement !== wings
    ? canvas.getBoundingClientRect()
    : undefined
}

function watch(watcher: () => void) {
  watchers.add(watcher)
  return () => {
    watchers.delete(watcher)
  }
}

export function useStage3d() {
  return useSyncExternalStore(watch, () => stage)
}

/** Forgets the engine, as after a reload of the page. */
export function forgetStage3d() {
  canvas = undefined
  wings?.remove()
  wings = undefined
  godot = undefined
  delete window.friendsduelStage
  handlers.clear()
  change(OFF)
}
