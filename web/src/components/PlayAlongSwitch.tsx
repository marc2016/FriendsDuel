import { useState } from 'react'
import { SwitchSetting } from '@/components/settings/fields'

// Browsers on televisions, streaming sticks and boxes, by what they call themselves.
const TELEVISION =
  /smart-?tv|hbbtv|web0s|netcast|tizen.+tv|googletv|google tv|android ?tv|bravia|crkey|\baft[a-z]/i

export function isTelevision(userAgent = window.navigator.userAgent) {
  return TELEVISION.test(userAgent)
}

/** Whether who opens a room plays as well; on a television they most likely do not. */
export function usePlayAlong() {
  return useState(() => !isTelevision())
}

/** For whoever opens or runs a room: play as well, or only run the evening (issue 455). */
export function PlayAlongSwitch({
  playing,
  onChange,
}: {
  playing: boolean
  onChange: (playing: boolean) => void
}) {
  return (
    <SwitchSetting
      id="play-along"
      label="Ich spiele selbst mit"
      hint={
        playing
          ? undefined
          : 'Dieses Gerät zeigt und steuert den Abend. Alle Spieler kommen mit dem Handy dazu.'
      }
      checked={playing}
      onChange={onChange}
    />
  )
}
