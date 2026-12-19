import type { EveningOrder, EveningPreview } from '@/generated/messages'

export const ORDER_LABELS: Record<EveningOrder, string> = {
  FIXED: 'Feste Reihenfolge',
  WHEEL: 'Glücksrad',
}

export const ORDER_EXPLANATIONS: Record<EveningOrder, string> = {
  FIXED: 'Die Spiele laufen in der Reihenfolge der Playlist.',
  WHEEL: 'Vor jedem Spiel dreht ein Rad mit allen Spielen, die noch nicht dran waren.',
}

export const PREVIEW_LABELS: Record<EveningPreview, string> = {
  SHOWN: 'Zeigen',
  SURPRISE: 'Überraschung',
}

export const PREVIEW_EXPLANATIONS: Record<EveningPreview, string> = {
  SHOWN: 'Alle sehen die Spiele des Abends schon in der Lobby.',
  SURPRISE: 'Die anderen sehen nur verdeckte Karten, jedes Spiel wird erst zu Beginn enthüllt.',
}

/** How the evening is played, for example "Glücksrad · Überraschung". */
export function eveningLine(order: EveningOrder, preview: EveningPreview): string {
  return `${ORDER_LABELS[order]} · ${PREVIEW_LABELS[preview]}`
}
