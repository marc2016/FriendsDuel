import { cn } from '@/lib/utils'

describe('cn', () => {
  it('keeps a text size of a round view next to a text colour', () => {
    expect(cn('text-round-caption', 'text-gold')).toBe('text-round-caption text-gold')
  })

  it('lets a later text size of a round view replace an earlier one', () => {
    expect(cn('text-round-caption', 'text-round-detail')).toBe('text-round-detail')
  })

  it('lets the text size of the sources of a round view replace a fixed text size', () => {
    expect(cn('text-xs text-muted-foreground', 'text-round-source')).toBe(
      'text-muted-foreground text-round-source',
    )
  })

  it('keeps a line height given before a text size', () => {
    expect(cn('leading-none', 'text-lg')).toBe('leading-none text-lg')
  })
})
