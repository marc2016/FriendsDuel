// What the walking prototype (#236) sends and receives. The server has the same in WorldMessages.

export type Point = { x: number; y: number }
export type Prop = Point & { kind: string; color?: string | null }
export type Block = Point & { width: number; height: number }

export type WorldMap = {
  width: number
  height: number
  start: Point
  edge: { left: number; top: number; right: number; bottom: number }
  props: Prop[]
  blocks: Block[]
}

/** One step: its running number and the direction, both parts from -100 to 100. */
export type Move = { step: number } & Point

export type WalkerView = Point & { id: number; lookX: number; lookY: number }

export type WorldMessage =
  | { type: 'welcome'; you: number; world: WorldMap }
  | { type: 'state'; time: number; step: number; walkers: WalkerView[] }
  | { type: 'full' }

export type WorldLink = { send: (move: Move) => void; close: () => void }

export type OpenLink = (onMessage: (message: WorldMessage) => void, onLost: () => void) => WorldLink

export const openServerLink: OpenLink = (onMessage, onLost) => {
  const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
  const socket = new WebSocket(`${scheme}://${window.location.host}/ws/world`)
  let closed = false
  socket.addEventListener('message', (event) => {
    if (!closed) {
      onMessage(JSON.parse(event.data) as WorldMessage)
    }
  })
  socket.addEventListener('close', () => {
    if (!closed) {
      onLost()
    }
  })
  return {
    send: (move) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(move))
      }
    },
    close: () => {
      closed = true
      if (socket.readyState === WebSocket.CONNECTING) {
        socket.addEventListener('open', () => socket.close())
      } else {
        socket.close()
      }
    },
  }
}
