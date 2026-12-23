import type { GameChoice, GameChooser, RoomView, VoteMethod } from '@/generated/messages'

export const CHOOSER_LABELS: Record<GameChooser, string> = {
  ADMIN: 'Raum-Admin',
  PLAYERS: 'Die Spieler stimmen ab',
}

export const CHOOSER_EXPLANATIONS: Record<GameChooser, string> = {
  ADMIN: 'Du stellst die Playlist zusammen.',
  PLAYERS: 'Vor dem Abend wählen alle zusammen. Die Playlist darf leer sein.',
}

export const METHOD_LABELS: Record<VoteMethod, string> = {
  WISH: 'Wunschzettel',
  MAJORITY: 'Mehrheit',
  SPREAD: 'Stimmen verteilen',
  LOTTERY: 'Lostopf',
}

export const METHOD_EXPLANATIONS: Record<VoteMethod, string> = {
  WISH: 'Jeder wählt ein Spiel, und jedes gewünschte Spiel wird gespielt.',
  MAJORITY: 'Jeder hat eine Stimme. Die Spiele mit den meisten Stimmen gewinnen.',
  SPREAD: 'Jeder hat mehrere Stimmen und darf sie auch auf ein Spiel häufen.',
  LOTTERY: 'Jede Stimme ist ein Los. Viele Lose helfen, aber auch Außenseiter können gewinnen.',
}

export function hasSeveralVotes(method: VoteMethod) {
  return method === 'SPREAD' || method === 'LOTTERY'
}

/** How the players vote, in one line, for example "Mehrheit · bis zu 3 Spiele". */
export function voteLine({ method, games }: GameChoice): string {
  if (method === 'WISH') return `${METHOD_LABELS.WISH} · jeder Wunsch zählt`
  return `${METHOD_LABELS[method]} · ${games === 1 ? '1 Spiel' : `bis zu ${games} Spiele`}`
}

/** "1 Stimme" or "3 Stimmen", in the draw "1 Los" or "3 Lose". */
export function votesText(count: number, method: VoteMethod): string {
  if (method === 'LOTTERY') return count === 1 ? '1 Los' : `${count} Lose`
  return count === 1 ? '1 Stimme' : `${count} Stimmen`
}

/** Who votes: like the server, only connected players and never a bot. */
export function votersIn(room: RoomView) {
  return room.teams
    .flatMap((team) => team.players)
    .filter((player) => player.connected && !player.bot)
}

/** What the host says about the vote: who is missing, or that it is about to begin. */
export function hostLine(room: RoomView): string {
  const vote = room.vote!
  if (vote.closed) {
    if (vote.secret) return 'Was kommt, wird nicht verraten!'
    return vote.candidates.some((candidate) => candidate.votes)
      ? 'Das habt ihr euch gewünscht!'
      : 'Keine Stimmen? Dann hat das Los gewählt!'
  }
  const missing = votersIn(room).filter((player) => !vote.done.includes(player.nickname))
  if (missing.length === 1) return `Nur ${missing[0].nickname} überlegt noch.`
  return `Noch ${missing.length} überlegen. Was spielen wir?`
}
