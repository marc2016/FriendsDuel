import { useEffect, useState } from 'react'
import { GameCover } from '@/components/GameCover'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { FaceDownCard } from '@/components/Playlist'
import { Button } from '@/components/ui/button'
import type { LeadView, RoomView } from '@/generated/messages'
import { factsLine } from '@/rounds/presentation'
import { roundTypeOf } from '@/rounds/roundTypes'
import { rotationAt } from './wheelMotion'
import { Wheel } from './Wheel'

const FRAME_MILLIS = 40

type EveningLeadProps = {
  room: RoomView
  serverClockOffset: number
  /** On the main screen everything is shown larger. */
  large?: boolean
  /** For the room admin: starts the round at once. */
  onSkip?: () => void
}

function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Lies above every page of the room while the server holds the next round in its lead: first the
// wheel spins, then the next game is revealed. Every device computes the same picture from the
// times of the lead and its own offset to the server clock.
export function EveningLead({ room, serverClockOffset, large, onSkip }: EveningLeadProps) {
  const lead = room.match?.lead
  if (!lead) {
    return null
  }
  return (
    <LeadPlaying
      room={room}
      lead={lead}
      serverClockOffset={serverClockOffset}
      large={large}
      onSkip={onSkip}
    />
  )
}

function useServerNow(serverClockOffset: number) {
  const [serverNow, setServerNow] = useState(() => Date.now() + serverClockOffset)
  useEffect(() => {
    const ticking = setInterval(() => setServerNow(Date.now() + serverClockOffset), FRAME_MILLIS)
    return () => clearInterval(ticking)
  }, [serverClockOffset])
  return serverNow
}

function LeadPlaying({
  room,
  lead,
  serverClockOffset,
  large,
  onSkip,
}: { room: RoomView; lead: LeadView } & Omit<EveningLeadProps, 'room'>) {
  const serverNow = useServerNow(serverClockOffset)
  const fields = room.match?.wheel ?? []
  const spinning = lead.spins && serverNow < lead.landsAt && fields.length > 0
  return (
    <section
      aria-label={spinning ? 'Glücksrad' : 'Nächstes Spiel'}
      data-testid="evening-lead"
      data-part={spinning ? 'spin' : 'reveal'}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-background/95 p-4 text-center text-foreground"
    >
      {spinning ? (
        <SpinningWheel room={room} lead={lead} serverNow={serverNow} large={large} />
      ) : null}
      {!spinning && <Reveal room={room} lead={lead} large={large} />}
      {onSkip && (
        <Button variant="secondary" className="absolute right-4 bottom-4" onClick={onSkip}>
          Überspringen
        </Button>
      )}
    </section>
  )
}

function SpinningWheel({
  room,
  lead,
  serverNow,
  large,
}: {
  room: RoomView
  lead: LeadView
  serverNow: number
  large?: boolean
}) {
  const fields = room.match?.wheel ?? []
  const landedIndex = Math.max(
    0,
    fields.findIndex((field) => field.position === lead.landedPosition),
  )
  const rotation = rotationAt(
    landedIndex,
    fields.length,
    lead.spinsFrom,
    lead.landsAt,
    serverNow,
    prefersReducedMotion(),
  )
  const stopped = serverNow >= lead.landsAt
  return (
    <div
      className={
        large ? 'flex w-full max-w-[60vh] flex-col gap-4' : 'flex w-full max-w-xs flex-col gap-2'
      }
    >
      <h2
        className={`font-display tracking-wide text-gold uppercase ${large ? 'text-6xl' : 'text-3xl'}`}
      >
        Glücksrad
      </h2>
      <Wheel
        fields={fields}
        roundTypes={room.roundTypes}
        rotation={rotation}
        landedPosition={stopped ? lead.landedPosition : undefined}
      />
      <p role="status" className={large ? 'text-3xl' : ''}>
        {stopped ? 'Das Rad steht.' : 'Das Rad dreht sich …'}
      </p>
    </div>
  )
}

function Reveal({ room, lead, large }: { room: RoomView; lead: LeadView; large?: boolean }) {
  const roundType =
    lead.roundType === null ? undefined : roundTypeOf(room.roundTypes, lead.roundType)
  return (
    <div
      className={`flex flex-col items-center gap-3 ${large ? 'w-full max-w-5xl' : 'w-full max-w-sm'}`}
    >
      <h2
        className={`font-display tracking-wide text-gold uppercase ${large ? 'text-6xl' : 'text-3xl'}`}
      >
        Nächstes Spiel
      </h2>
      {roundType ? (
        <>
          <GameCover
            roundType={roundType.id}
            name={roundType.name}
            form={large ? 'wide' : 'portrait'}
            className={large ? 'w-full max-w-4xl' : 'w-48'}
          />
          <p className={large ? 'max-w-4xl text-3xl' : ''}>{roundType.description}</p>
          <p className={`text-muted-foreground ${large ? 'text-2xl' : 'text-sm'}`}>
            {factsLine(roundType)}
          </p>
        </>
      ) : (
        <FaceDownCard className={large ? 'w-64' : 'w-32'} />
      )}
      <p className={large ? 'text-3xl' : ''}>
        <HowOftenItCounts multiplier={lead.multiplier} />
      </p>
    </div>
  )
}
