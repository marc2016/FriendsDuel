import { GREETING_SENTENCES } from '@/looks/host/greetings'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { GREETING_VOICES, HOST_LINES, SPOKEN_GAMES } from './hostLines'

const RECORDINGS = Object.keys(import.meta.glob('../../public/sounds/host/*.mp3')).map((file) =>
  file.split('/').at(-1)!.replace('.mp3', ''),
)

// Games may go in before their announcement is recorded, see issues #410 and #413. Until then it stands in the
// speech bubble only. Whoever adds the recording takes its line out here.
const OPEN_RECORDINGS = ['game-cardGolf', 'game-islandDuel', 'game-quizCake']

describe('the spoken lines of the host', () => {
  it('each have their recording, made with scripts/host-voice/generate.mjs, or are listed as open', () => {
    expect([...RECORDINGS, ...OPEN_RECORDINGS].sort()).toEqual(Object.keys(HOST_LINES).sort())
  })

  it('announce every game but the one for the tests', () => {
    expect(Object.keys(SPOKEN_GAMES).sort()).toEqual(
      Object.keys(ROUND_TYPE_BLOCKS)
        .filter((id) => id !== 'testRound')
        .sort(),
    )
  })

  it('have one greeting for each greeting of the speech bubble', () => {
    expect(GREETING_VOICES).toHaveLength(GREETING_SENTENCES.length)
  })
})
