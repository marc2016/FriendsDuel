import type { TabooView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { TabooSpectatorView } from '@/rounds/taboo/TabooSpectatorView'

const READY: TabooView = {
  phase: 'READY',
  turnNumber: 1,
  turnCount: 4,
  team: 'RED',
  explainer: 'Anna',
  role: null,
  card: null,
  explaining: 'TYPED',
  lines: [],
  turnPoints: 0,
  doneCards: [],
  previousTurn: null,
  roundPoints: { RED: 0, BLUE: 0 },
  cardsLeft: 48,
}

const EXPLAINING: TabooView = {
  ...READY,
  phase: 'EXPLAINING',
  lines: [
    { player: 'Anna', text: 'Da liegt man im Liegestuhl', hint: true },
    { player: 'Ben', text: 'Balkon', hint: false },
  ],
  cardsLeft: 47,
}

const GUESSED: TabooView = {
  ...EXPLAINING,
  lines: [...EXPLAINING.lines, { player: 'Ben', text: 'Strand', hint: false }],
  turnPoints: 5,
  doneCards: [{ term: 'Strand', outcome: 'GUESSED', by: null }],
  roundPoints: { RED: 5, BLUE: 0 },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <TabooSpectatorView key="ready" content={READY} />,
        <TabooSpectatorView key="explaining" content={EXPLAINING} />,
        <TabooSpectatorView key="guessed" content={GUESSED} />,
      ]}
    />
  )
}
