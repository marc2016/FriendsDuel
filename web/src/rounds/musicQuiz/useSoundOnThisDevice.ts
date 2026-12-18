import { useState } from 'react'
import type { MusicQuizView } from '@/generated/messages'

const STORAGE_PREFIX = 'friendsduel.musicQuiz.sound.'

function remembered(roundId: string) {
  try {
    return window.sessionStorage.getItem(STORAGE_PREFIX + roundId)
  } catch {
    return null
  }
}

/** The phone's own choice of sound for this round, kept over a reload; at first from the entry. */
export function useSoundOnThisDevice(view: MusicQuizView): [boolean, (on: boolean) => void] {
  const [chosen, setChosen] = useState<{ roundId: string; on: boolean }>()
  const stored = remembered(view.roundId)
  const fromEntry = view.sound === 'EVERY_DEVICE'
  const on =
    chosen?.roundId === view.roundId ? chosen.on : stored === null ? fromEntry : stored === 'true'
  return [
    on,
    (next: boolean) => {
      try {
        window.sessionStorage.setItem(STORAGE_PREFIX + view.roundId, String(next))
      } catch {
        // Without storage the choice holds until the next reload.
      }
      setChosen({ roundId: view.roundId, on: next })
    },
  ]
}
