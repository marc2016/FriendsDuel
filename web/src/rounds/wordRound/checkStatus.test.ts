import type { WordRoundCell, WordRoundRow } from '@/generated/messages'
import { CHECK_STATUS, sameAnswerIn } from './checkStatus'

function cellIn(group: number, number: number): WordRoundCell {
  return {
    number,
    nickname: `Spieler ${number}`,
    team: 'RED',
    text: `Wort ${number}`,
    group,
    status: 'LISTED',
    valid: 0,
    invalid: 0,
    points: 10,
    own: false,
  }
}

describe('the check status of a field', () => {
  it('knows a field has the same answer as another one only when another field of the row is in its group', () => {
    const row: WordRoundRow = {
      category: 'Stadt',
      cells: [cellIn(1, 1), cellIn(1, 2), cellIn(2, 3)],
      likely: [],
    }

    expect(row.cells.map((cell) => sameAnswerIn(row, cell))).toEqual([true, true, false])
  })

  it.each([
    ['LISTED', '✓', 'in der Liste'],
    ['UNKNOWN', '?', 'unbekannt'],
    ['CHALLENGED', '⚖', 'angezweifelt'],
    ['ACCEPTED', '✓', 'gilt'],
    ['REJECTED', '✗', 'abgelehnt'],
  ] as const)(
    'names the check status %s with the sign %s and the name „%s“',
    (status, sign, name) => {
      expect(CHECK_STATUS[status]).toEqual({ sign, name })
    },
  )
})
