import { useState } from 'react'
import { SwitchSetting } from '@/components/settings/fields'
import { isTelevision } from '@/lib/televisionScreen'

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
