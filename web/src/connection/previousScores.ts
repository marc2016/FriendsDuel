import { createContext, useContext } from 'react'
import type { RoomView, Team } from '@/generated/messages'

export type PreviousScores = Partial<Record<Team, number>>

export const PreviousScoresContext = createContext<PreviousScores>({})

export function scoresIn(view: RoomView | undefined): PreviousScores {
  return Object.fromEntries(view?.match?.scores.map((score) => [score.team, score.points]) ?? [])
}

export function usePreviousPointsOf(team: Team) {
  return useContext(PreviousScoresContext)[team]
}
