import type { CheckStatus, WordRoundCell, WordRoundRow } from '@/generated/messages'

export const CHECK_STATUS: Record<CheckStatus, { sign: string; name: string }> = {
  LISTED: { sign: '✓', name: 'in der Liste' },
  UNKNOWN: { sign: '?', name: 'unbekannt' },
  CHALLENGED: { sign: '⚖', name: 'angezweifelt' },
  ACCEPTED: { sign: '✓', name: 'gilt' },
  REJECTED: { sign: '✗', name: 'abgelehnt' },
}

export function sameAnswerIn(row: WordRoundRow, cell: WordRoundCell) {
  return row.cells.some((other) => other.number !== cell.number && other.group === cell.group)
}
