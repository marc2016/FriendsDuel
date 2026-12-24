import { randomAvatar } from '@/avatar/randomAvatar'
import type { RoomView } from '@/generated/messages'
import { freeSeatsIn, lobbyLine } from './lobbyLine'

function roomWith(red: string[], blue: string[]) {
  const players = (nicknames: string[]) =>
    nicknames.map((nickname) => ({
      nickname,
      admin: nickname === 'Anna',
      self: false,
      connected: true,
      avatar: randomAvatar(),
      bot: null,
    }))
  return {
    teams: [
      { id: 'RED', name: 'Rot', players: players(red) },
      { id: 'BLUE', name: 'Blau', players: players(blue) },
    ],
  } as unknown as RoomView
}

describe('lobbyLine', () => {
  it.each([
    [['Anna'], [], 'Team Blau sucht noch Mitspieler!'],
    [['Anna', 'Ben'], ['Carla'], 'Bei Blau ist noch ein Platz frei!'],
    [['Anna'], ['Ben', 'Carla', 'Dirk'], 'Bei Rot sind noch 2 Plätze frei!'],
    [['Anna'], ['Ben'], 'Alle da? Anna startet gleich.'],
  ])('says for %j against %j: %s', (red, blue, line) => {
    expect(lobbyLine(roomWith(red, blue))).toBe(line)
  })
})

describe('freeSeatsIn', () => {
  it.each([
    [['Anna'], [], 0, 1],
    [['Anna', 'Ben', 'Cleo'], ['Dirk'], 0, 2],
    [['Anna', 'Ben', 'Cleo', 'Dirk', 'Eva'], [], 0, 3],
    [['Anna'], ['Ben'], 0, 0],
  ])('leaves for %j against %j %i and %i places free', (red, blue, inRed, inBlue) => {
    const room = roomWith(red, blue)
    expect(freeSeatsIn(room, 'RED')).toBe(inRed)
    expect(freeSeatsIn(room, 'BLUE')).toBe(inBlue)
  })
})
