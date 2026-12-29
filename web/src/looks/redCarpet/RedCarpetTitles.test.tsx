import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { Arrival } from './introTimeline'
import { RedCarpetTitles } from './RedCarpetTitles'

const arrivals: Arrival[] = [
  { nickname: 'Anna', avatar: randomAvatar(), team: 'RED', teamName: 'Rot' },
]

describe('the writing over the arrival in 3D', () => {
  it('opens the evening with its title', () => {
    render(<RedCarpetTitles moment={{ part: 'opening', at: 1_500 }} arrivals={arrivals} />)
    expect(screen.getByTestId('intro-title')).toHaveTextContent('DER ABEND BEGINNT')
  })

  it('names the guest who arrives and the team', () => {
    render(
      <RedCarpetTitles moment={{ part: 'arrival', index: 0, at: 1_000 }} arrivals={arrivals} />,
    )
    expect(screen.getByTestId('lower-third')).toHaveTextContent('Team RotAnna')
  })

  it('fades out at the very end', () => {
    render(<RedCarpetTitles moment={{ part: 'closing', at: 2_500 }} arrivals={arrivals} />)
    expect(screen.getByTestId('red-carpet-titles').firstElementChild).toHaveStyle({ opacity: '1' })
  })
})
