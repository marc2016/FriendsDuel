import { useContext, useEffect, useRef } from 'react'
import { ShowMomentsContext } from '@/connection/showMoments'
import { useServerNow } from '@/connection/useServerNow'
import type { RoomView, Team, TeamScoreView } from '@/generated/messages'
import { dueHostLine } from './dueHostLine'
import { POINTS_VOICES } from './hostLines'

/** Some games give points every few seconds; the host leaves them room. */
const BETWEEN_COMMENTS_MILLIS = 20_000

/**
 * Gives the host of the television his voice (issue 199): he greets, announces the next game, tells
 * the standings, leads through the break and comments on points. Like the other sounds a line
 * is only said live, never for what the screen already shows when it opens or connects anew.
 */
export function useHostVoice(
  room: RoomView,
  standings: boolean,
  serverClockOffset: number,
  speak: (line: string) => void,
  isSpeaking: () => boolean,
) {
  const due = dueHostLine(room, standings, useServerNow(serverClockOffset))
  const occasion = due?.occasion
  const line = due?.line
  const delayMillis = due?.delayMillis ?? 0
  const evening = room.match !== null
  const said = useRef(new Set([occasion]))
  // A line may wait for a moment; whether the television is muted counts when it is due.
  const speakNow = useRef(speak)
  useEffect(() => {
    speakNow.current = speak
  }, [speak])
  useEffect(() => {
    if (!evening) {
      said.current.clear()
    }
  }, [evening])
  useEffect(() => {
    // After a break the screen shows the same as before; it is not said again.
    if (!line || said.current.has(occasion)) {
      return
    }
    said.current.add(occasion)
    const waiting = window.setTimeout(() => speakNow.current(line), delayMillis)
    return () => window.clearTimeout(waiting)
  }, [occasion, line, delayMillis])

  const showMoments = useContext(ShowMomentsContext)
  const lastHandled = useRef(0)
  const lastComment = useRef(-BETWEEN_COMMENTS_MILLIS)
  const inRound = room.phase === 'ROUND'
  const scores = room.match?.scores
  const knownPoints = useRef<Partial<Record<Team, number>>>(pointsOf(scores))
  useEffect(() => {
    for (const { id, moment } of showMoments) {
      if (id <= lastHandled.current) {
        continue
      }
      lastHandled.current = id
      if (moment.type !== 'scoreChanged') {
        continue
      }
      // The room admin can also take points away.
      const gained = moment.points > (knownPoints.current[moment.team] ?? 0)
      knownPoints.current[moment.team] = moment.points
      const now = performance.now()
      if (
        gained &&
        inRound &&
        !isSpeaking() &&
        now - lastComment.current >= BETWEEN_COMMENTS_MILLIS
      ) {
        lastComment.current = now
        speak(`points-${id % POINTS_VOICES.length}-${moment.team.toLowerCase()}`)
      }
    }
  }, [showMoments, inRound, speak, isSpeaking])
  // After the moments, which tell of a change before or together with the view that contains it.
  useEffect(() => {
    knownPoints.current = pointsOf(scores)
  }, [scores])
}

function pointsOf(scores: TeamScoreView[] = []) {
  return Object.fromEntries(scores.map(({ team, points }) => [team, points]))
}
