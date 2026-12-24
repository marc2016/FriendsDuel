import { useEffect, useRef, useState } from 'react'
import { openServerLink, type OpenLink, type WorldLink, type WorldMap } from './link'
import { OtherWalks } from './otherWalks'
import { OwnWalk } from './ownWalk'
import { Stick } from './Stick'
import { useDirection } from './useDirection'
import type { Measured } from './WorldGame'

type Status = 'connecting' | 'walking' | 'full' | 'lost'

const NOTICES: Record<Exclude<Status, 'walking'>, string> = {
  connecting: 'Die Welt wird geladen …',
  full: 'Die Welt ist gerade voll. Bitte versuche es später noch einmal.',
  lost: 'Keine Verbindung zur Welt. Vielleicht ist der Prototyp auf diesem Server nicht eingeschaltet.',
}

/** The walking prototype for the hide-and-seek game (#236): a world, no rules yet. */
export function WorldPage({ openLink = openServerLink }: { openLink?: OpenLink }) {
  const place = useRef<HTMLDivElement>(null)
  const { direction, steer } = useDirection()
  const [status, setStatus] = useState<Status>('connecting')
  const [night, setNight] = useState(false)
  const nightNow = useRef(night)
  const [measured, setMeasured] = useState<Measured>()

  useEffect(() => {
    nightNow.current = night
  }, [night])

  useEffect(() => {
    let left = false
    let stopGame = () => {}
    let measuring: ReturnType<typeof setInterval> | undefined
    let own: OwnWalk | undefined
    let you = 0
    const others = new OtherWalks()
    const link: WorldLink = openLink(
      (message) => {
        if (message.type === 'full') {
          setStatus('full')
          link.close()
        } else if (message.type === 'state') {
          others.serverSays(message.time, message.walkers, performance.now())
          const mine = message.walkers.find(({ id }) => id === you)
          if (mine) {
            own?.serverSays(mine, message.step)
          }
        } else {
          you = message.you
          own = new OwnWalk(message.world, link.send)
          void showWorld(own, message.world)
        }
      },
      () => setStatus('lost'),
    )

    async function showWorld(walk: OwnWalk, world: WorldMap) {
      // Phaser is large, so only who walks through the world loads it.
      const { startWorld } = await import('./WorldGame')
      if (left || !place.current) {
        return
      }
      const game = startWorld(place.current, world, you, walk, others, {
        direction,
        night: () => nightNow.current,
      })
      stopGame = game.stop
      measuring = setInterval(() => setMeasured(game.measured()), 1000)
      setStatus('walking')
    }

    return () => {
      left = true
      clearInterval(measuring)
      link.close()
      stopGame()
    }
  }, [openLink, direction])

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#05030c] text-xl text-white">
      <h1 className="sr-only">Prototyp: durch die 2D-Welt laufen</h1>
      <div ref={place} className="absolute inset-0" />
      {status === 'walking' ? (
        <>
          <p className="absolute top-3 left-3 bg-[#05030c]/80 px-2">
            {measured
              ? `${measured.walkers} hier · ${measured.picturesPerSecond} Bilder/s`
              : 'Los geht’s!'}
          </p>
          <button
            type="button"
            aria-pressed={night}
            className="absolute top-3 right-3 min-h-11 border-4 border-[#6a7ae0] bg-[#2b3a9a] px-3"
            onClick={() => setNight(!night)}
          >
            {night ? 'Licht an' : 'Licht aus'}
          </button>
          <div className="absolute bottom-8 left-8 hidden pointer-coarse:block">
            <Stick onSteer={steer} />
          </div>
          <p className="absolute bottom-3 left-3 bg-[#05030c]/80 px-2 pointer-coarse:hidden">
            Pfeiltasten: laufen
          </p>
        </>
      ) : (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center p-8 text-center"
        >
          {NOTICES[status]}
        </p>
      )}
    </main>
  )
}
