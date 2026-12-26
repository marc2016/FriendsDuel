import { createContext, useEffect, useState, useSyncExternalStore } from 'react'
import { TitleMusic, type MusicChoice, type MusicPlace } from './TitleMusic'

type MusicControls = { choice: MusicChoice; toggle: () => void }

/** What the switch for the title music needs, wherever on the page it stands. */
export const TitleMusicContext = createContext<MusicControls>({
  choice: undefined,
  toggle: () => {},
})

/** Lets the title music follow the player from place to place. */
export function useTitleMusic(place: MusicPlace) {
  const [music] = useState(() => new TitleMusic())
  const choice = useSyncExternalStore(music.subscribe, music.currentChoice)

  useEffect(() => music.open(), [music])
  useEffect(() => music.enter(place), [music, place])

  return { controls: { choice, toggle: music.toggle }, openingRoom: music.openingRoom }
}
