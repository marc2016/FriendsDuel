import { useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { MusicQuizEffectUnion, MusicQuizView } from '@/generated/messages'
import { SnippetPlayer, type LoadStatus } from '@/rounds/musicQuiz/snippetPlayer'

const NOTHING_TO_SUBSCRIBE = () => () => {}

export type SnippetSound = {
  /** Whether this browser can play sound at all. */
  available: boolean
  /** Whether the browser waits for a touch before it plays sound. */
  locked: boolean
  /** How far the snippet of the current stage has loaded on this device. */
  snippet: LoadStatus
  unlock: () => void
}

/**
 * Loads the snippet of the view during the lead-in, plays it on the server's signal and stops it
 * when the stage is over; plays the whole preview when a song is revealed.
 */
export function useSnippetPlayer(view: MusicQuizView, soundOn: boolean): SnippetSound {
  const [player] = useState(() =>
    'AudioContext' in window ? new SnippetPlayer(() => new AudioContext()) : undefined,
  )
  useSyncExternalStore(player?.subscribe ?? NOTHING_TO_SUBSCRIBE, () => player?.snapshot)
  const showMoments = useContext(ShowMomentsContext)
  const lastHandled = useRef(Number.MAX_SAFE_INTEGER)
  const snippetUrl = view.snippetUrl
  const previewUrl = view.reveal?.previewUrl
  const phase = view.phase

  const unlock = useCallback(() => player?.unlock(), [player])

  useEffect(() => {
    player?.open()
    return () => player?.close()
  }, [player])

  useEffect(() => {
    player?.setSoundOn(soundOn)
  }, [player, soundOn])

  useEffect(() => {
    if (snippetUrl) {
      player?.prepare(snippetUrl)
    }
  }, [player, snippetUrl])

  useEffect(() => {
    if (previewUrl) {
      player?.prepare(previewUrl)
    }
  }, [player, previewUrl])

  useEffect(() => {
    const playsSnippet = phase === 'playing'
    const playsPreview = phase === 'revealing'
    if (
      player &&
      !(playsSnippet && snippetUrl && player.isPlaying(snippetUrl)) &&
      !(playsPreview && previewUrl && player.isPlaying(previewUrl))
    ) {
      player.stop()
    }
  }, [player, phase, snippetUrl, previewUrl])

  // Moments from before this device opened the round are history: it waits for the next signal.
  useEffect(() => {
    if (lastHandled.current === Number.MAX_SAFE_INTEGER) {
      lastHandled.current = showMoments.at(-1)?.id ?? 0
      return
    }
    for (const { id, moment } of showMoments) {
      if (id <= lastHandled.current) {
        continue
      }
      lastHandled.current = id
      if (moment.type !== 'roundEffect' || moment.roundType !== 'musicQuiz' || !player) {
        continue
      }
      const effect = moment.effect as MusicQuizEffectUnion
      if (effect.type === 'snippetStarted') {
        player.start(effect.snippetUrl)
      } else if ((effect.type === 'solved' || effect.type === 'unsolved') && previewUrl) {
        player.start(previewUrl)
      } else if (effect.type === 'buzzed') {
        player.stop()
      }
    }
  }, [player, showMoments, previewUrl])

  return {
    available: player !== undefined,
    locked: player?.locked ?? false,
    snippet: player?.statusOf(snippetUrl) ?? 'none',
    unlock,
  }
}
