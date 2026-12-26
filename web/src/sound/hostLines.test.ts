import { GREETING_SENTENCES } from '@/looks/host/greetings'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { GREETING_VOICES, HOST_LINES, SPOKEN_GAMES } from './hostLines'

const RECORDINGS = Object.keys(import.meta.glob('../../public/sounds/host/*.mp3')).map((file) =>
  file.split('/').at(-1)!.replace('.mp3', ''),
)

describe('the spoken lines of the host', () => {
  it('each have their recording, made with scripts/host-voice/generate.mjs', () => {
    expect(RECORDINGS.sort()).toEqual(Object.keys(HOST_LINES).sort())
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
