import type { PictureWhispersView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { PictureWhispersSpectatorView } from '@/rounds/pictureWhispers/PictureWhispersSpectatorView'

const CHOOSING: PictureWhispersView = {
  phase: 'CHOOSING',
  passNumber: 0,
  passCount: 3,
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dennis', team: 'BLUE' },
  ],
  done: ['Anna'],
  offer: null,
  task: null,
}

const PASSING: PictureWhispersView = {
  ...CHOOSING,
  phase: 'PASSING',
  passNumber: 1,
  done: ['Carla'],
}

const NEXT_PASS: PictureWhispersView = {
  ...PASSING,
  passNumber: 2,
  done: ['Anna', 'Ben', 'Dennis'],
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <PictureWhispersSpectatorView key="choosing" content={CHOOSING} />,
        <PictureWhispersSpectatorView key="passing" content={PASSING} />,
        <PictureWhispersSpectatorView key="next" content={NEXT_PASS} />,
      ]}
    />
  )
}
