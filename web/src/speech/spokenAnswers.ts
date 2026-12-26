import { useEffect, useState } from 'react'
import { rememberedSessionKey } from '@/connection/sessionKey'
import { canRecord } from './recorder'

const ADDRESS = '/spoken-answers'

/** Who understands the spoken answers of this room, null if nobody does. */
async function speechServiceOfRoom(signal: AbortSignal): Promise<string | null> {
  const sessionKey = rememberedSessionKey()
  if (sessionKey === null) return null
  const response = await fetch(ADDRESS, { headers: { 'X-Session-Key': sessionKey }, signal })
  if (response.status !== 200) return null
  return ((await response.json()) as { service: string }).service
}

/** The text of a recording, empty if nothing usable was said; fails if nobody could be asked. */
export async function textOf(recording: ArrayBuffer): Promise<string> {
  const response = await fetch(ADDRESS, {
    method: 'POST',
    headers: { 'X-Session-Key': rememberedSessionKey() ?? '', 'Content-Type': 'audio/wav' },
    body: recording,
  })
  if (!response.ok) throw new Error(`Spoken answer refused with status ${response.status}`)
  return ((await response.json()) as { text: string }).text
}

/** Asks anew with every round, because the room admin may add or remove a key at any time. */
export function useSpeechService(round: number, wanted: boolean): string | null {
  const [service, setService] = useState<string | null>(null)

  useEffect(() => {
    if (!wanted || !canRecord()) return
    const asking = new AbortController()
    speechServiceOfRoom(asking.signal).then(setService, () => {
      if (!asking.signal.aborted) setService(null)
    })
    return () => asking.abort()
  }, [round, wanted])

  return wanted ? service : null
}
