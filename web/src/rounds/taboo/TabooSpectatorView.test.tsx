import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { TabooView } from '@/generated/messages'
import { NEXT_READY, ON_TV } from './fixtures'
import { TabooSpectatorView } from './TabooSpectatorView'

function renderTv(content: TabooView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <TabooSpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('TabooSpectatorView', () => {
  it('shows who explains for which team, the points of the turn and the done cards', () => {
    renderTv(ON_TV)

    expect(screen.getByRole('heading', { name: 'Anna erklärt für Team Rot' })).toBeVisible()
    expect(screen.getByText('5')).toBeVisible()
    const done = screen.getByRole('list', { name: 'Erledigte Karten' })
    expect(within(done).getByText('Zahnbürste')).toBeVisible()
    expect(screen.queryByText('Strand')).not.toBeInTheDocument()
  })

  it('shows the Tabu stamp when a guardian buzzes', () => {
    renderTv(
      {
        ...ON_TV,
        doneCards: [...ON_TV.doneCards, { term: 'Strand', outcome: 'VIOLATION', by: 'Carla' }],
      },
      [
        {
          id: 1,
          moment: {
            type: 'roundEffect',
            roundType: 'taboo',
            effect: {
              type: 'cardDone',
              team: 'RED',
              explainer: 'Anna',
              term: 'Strand',
              outcome: 'VIOLATION',
              by: 'Carla',
              turnPoints: 0,
            },
          },
        },
      ],
    )

    expect(screen.getByText('Tabu!')).toBeInTheDocument()
    expect(screen.getByText('Verstoß, gemeldet von Carla')).toBeVisible()
  })

  it('shows the next explainer and the result of the turn before', () => {
    renderTv(NEXT_READY)

    expect(
      screen.getByRole('heading', { name: 'Gleich erklärt Carla für Team Blau' }),
    ).toBeVisible()
    expect(screen.getByRole('region', { name: 'Voriger Zug' })).toHaveTextContent(
      'Voriger Zug: Anna für Team Rot – 0 Punkte',
    )
  })
})
