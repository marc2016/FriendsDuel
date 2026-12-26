import { announcedIn } from '@/components/AnnouncementCard'
import type { MatchView, PauseView, RoomView } from '@/generated/messages'
import { greetingAt } from '@/looks/host/greetingTimeline'
import { leadIn } from '@/looks/host/standings'
import { breakIn } from '@/looks/studioBreak/breakTimeline'
import { SPOKEN_GAMES } from './hostLines'

/** `occasion` stays the same as long as the line is due, so that each one is said only once. */
type DueLine = { occasion: string; line: string; delayMillis?: number }

/** The fanfare for the winners comes first. */
const AFTER_THE_FANFARE_MILLIS = 1_800

/** What the host has to say right now, beside his speech bubble; undefined for nothing. */
export function dueHostLine(
  room: RoomView,
  standings: boolean,
  serverNow: number,
): DueLine | undefined {
  const match = room.match
  if (!match) return undefined
  const pause = breakIn(match)
  if (pause) return lineInTheBreak(pause)
  if (match.pause?.intro) return greetingLine(room, match.pause, serverNow)
  if (room.phase === 'RESULT') {
    return {
      occasion: 'farewell',
      line: `farewell-${match.winner?.toLowerCase() ?? 'tie'}`,
      delayMillis: AFTER_THE_FANFARE_MILLIS,
    }
  }
  if (room.phase !== 'ROUND_BREAK') return undefined
  return standings ? standingsLine(match) : announcementLine(match)
}

function lineInTheBreak(pause: PauseView): DueLine {
  const [missing, ...others] = pause.missingTeams
  const line =
    pause.endsAt !== null
      ? 'break-goodbye'
      : missing && others.length === 0
        ? `break-waiting-${missing.toLowerCase()}`
        : 'break-welcome'
  return { occasion: `${line} ${pause.since}`, line }
}

function greetingLine(room: RoomView, pause: PauseView, serverNow: number): DueLine | undefined {
  const greeting = greetingAt(pause, serverNow)
  const team = room.teams.find(({ players }) =>
    players.some(({ nickname }) => nickname === greeting?.nickname),
  )
  if (!greeting || !team) return undefined
  return {
    occasion: `greeting ${greeting.nickname}`,
    line: `greeting-${greeting.sentence}-${team.id.toLowerCase()}`,
  }
}

function standingsLine(match: MatchView): DueLine {
  const lead = leadIn(match.scores)
  const line = lead
    ? `standings-${lead.close ? 'close' : 'ahead'}-${lead.first.team.toLowerCase()}`
    : 'standings-tie'
  return { occasion: `standings before ${match.upcoming?.number}`, line }
}

function announcementLine(match: MatchView): DueLine | undefined {
  const announced = announcedIn(match)
  if (!announced || !(announced.roundType in SPOKEN_GAMES)) return undefined
  return {
    occasion: `game ${announced.number}`,
    line: `game-${announced.roundType}`,
  }
}
