import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

const FIELD_GAMES = [
  'pixelSnakes',
  'towerDefense',
  'stackingTower',
  'drawingGuess',
  'pictureZoom',
  'posterRound',
  'tapRace',
  'colourSequence',
  'hotPotato',
  'blindStopwatch',
  'reactionRound',
  'hideAndSeek',
  'alienAlarm',
  'sockHunt',
  'snowballFight',
  'cardGolf',
  'sameWavelength',
  'confettiBomb',
  'pixelRace',
  'museumNight',
  'pictureWhispers',
  'timeline',
  'mapPin',
  'countryOutlines',
  'islandDuel',
]

describe('the games with a playing field or a picture in the studio', () => {
  it.each(FIELD_GAMES)('%s puts the teams beside the tall wall on every screen', (id) => {
    const blocks = ROUND_TYPE_BLOCKS[id]!
    expect(blocks.taskPanel?.camera).toBe('close')
    expect(blocks.camera ?? 'close').toBe('close')
  })
})
