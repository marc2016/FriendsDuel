import type { SameWavelengthView } from '@/generated/messages'

export function wavelengthView(changes: Partial<SameWavelengthView> = {}): SameWavelengthView {
  return {
    phase: 'ADJUSTING',
    turnNumber: 2,
    turnCount: 6,
    together: false,
    team: 'RED',
    giver: 'Anna',
    role: null,
    left: 'peinlich',
    right: 'cool',
    target: null,
    hint: 'Socken in Sandalen',
    pointers: [],
    tipped: [],
    tips: [],
    result: null,
    roundPoints: { RED: 4, BLUE: 1 },
    ...changes,
  }
}
