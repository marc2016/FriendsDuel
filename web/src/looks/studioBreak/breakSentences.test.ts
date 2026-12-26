import type { PauseView, RoomView } from '@/generated/messages'
import { BREAK_SENTENCES, breakLine } from './breakSentences'
import { SENTENCE_MILLIS } from './breakTimeline'

const player = (nickname: string, connected = true) => ({ nickname, connected })
const room = {
  teams: [
    { id: 'RED', name: 'Rot', players: [player('Anna'), player('Ben', false)] },
    { id: 'BLUE', name: 'Blau', players: [player('$& Carla')] },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 50 },
      { team: 'BLUE', name: 'Blau', points: 40 },
    ],
  },
} as unknown as RoomView
const pause = { since: 5_000_000, missingTeams: [], endsAt: null } as unknown as PauseView
const lineAt = (number: number, changes: Partial<PauseView> = {}) =>
  breakLine(room, { ...pause, ...changes }, pause.since + number * SENTENCE_MILLIS)
const said = (number: number, changes: Partial<PauseView> = {}) => lineAt(number, changes).says

describe('the host in the break', () => {
  it('invites everyone to the sofas and then sums up the scores', () => {
    expect(said(0)).toBe('Kleine Pause! Kommt alle mit aufs Sofa.')
    expect(said(1)).toBe('Rot liegt vorn, Blau ist dicht dran!')
  })

  it('talks to the connected players in turns and repeats nothing until the list is used up', () => {
    const sentences = BREAK_SENTENCES.map((_, place) => said(place + 2))
    expect(new Set(sentences).size).toBe(BREAK_SENTENCES.length)
    sentences.forEach((sentence, place) => {
      expect(sentence).toMatch(/Anna|\$& Carla/)
      expect(sentence).not.toMatch(/[{}]|Ben/)
      if (place > 0) {
        expect(sentence.includes('Anna')).not.toBe(sentences[place - 1].includes('Anna'))
      }
    })
  })

  it('tells whom it talks to, unless it talks to everyone', () => {
    expect(lineAt(0).to).toBeUndefined()
    expect(lineAt(1).to).toBeUndefined()
    const asked = [lineAt(2).to, lineAt(3).to]
    expect(asked.sort()).toEqual(['$& Carla', 'Anna'])
    expect(lineAt(2, { missingTeams: ['BLUE'] }).to).toBeUndefined()
    expect(lineAt(3, { endsAt: 6_000_000 }).to).toBeUndefined()
  })

  it('says again and again which team is missing', () => {
    const missingTeams: PauseView['missingTeams'] = ['BLUE']
    expect(said(0, { missingTeams })).toContain('Wir warten noch auf Team Blau.')
    expect(said(1, { missingTeams })).not.toContain('Wir warten')
    expect(said(2, { missingTeams })).toContain('Wir warten noch auf Team Blau.')
  })

  it('sends everyone back once the break ends', () => {
    expect(said(4, { endsAt: 6_000_000 })).toBe('Weiter geht’s! Alle zurück an die Plätze.')
  })
})
