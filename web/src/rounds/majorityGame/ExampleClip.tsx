import type { MajorityGameView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { MajorityGameSpectatorView } from '@/rounds/majorityGame/MajorityGameSpectatorView'

const ASKED: MajorityGameView = {
  questionNumber: 1,
  questionCount: 5,
  question: 'Nenne etwas, das man im Kühlschrank fast immer hat.',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  answered: [],
  ownAnswer: null,
  roundPoints: { RED: 0, BLUE: 0 },
  suspense: null,
  reveal: null,
}

const ANSWERING: MajorityGameView = { ...ASKED, answered: ['Ben', 'Carla'] }

const REVEALED: MajorityGameView = {
  ...ASKED,
  answered: ['Anna', 'Ben', 'Carla', 'Dirk'],
  roundPoints: { RED: 12, BLUE: 6 },
  reveal: {
    groups: [
      {
        number: 1,
        name: 'Milch',
        members: [
          { nickname: 'Anna', team: 'RED', typed: 'Milch' },
          { nickname: 'Ben', team: 'RED', typed: 'Vollmilch' },
          { nickname: 'Carla', team: 'BLUE', typed: 'Milch' },
        ],
        majority: true,
      },
      {
        number: 2,
        name: 'Butter',
        members: [{ nickname: 'Dirk', team: 'BLUE', typed: 'Butter' }],
        majority: false,
      },
    ],
    points: { RED: 12, BLUE: 6 },
    selectedGroup: null,
  },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <MajorityGameSpectatorView key="asked" content={ASKED} />,
        <MajorityGameSpectatorView key="answering" content={ANSWERING} />,
        <MajorityGameSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
