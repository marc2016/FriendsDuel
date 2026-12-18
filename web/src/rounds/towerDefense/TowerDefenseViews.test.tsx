import { fireEvent, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { RoundAction, TowerDefenseView } from '@/generated/messages'
import { at, field, TEAM_ROUND, TWELVE_FIELDS } from './fixtures'
import { avatarCues, summary } from './towerDefense'
import { TowerDefensePhoneView } from './TowerDefensePhoneView'
import { TowerDefenseSpectatorView } from './TowerDefenseSpectatorView'

const PLAYING: RoundAction[] = ['SUGGEST']

function renderPhone(content: TowerDefenseView, allowed = PLAYING, problem?: string) {
  const act = vi.fn()
  render(
    <ShowMomentsContext value={[]}>
      <TowerDefensePhoneView
        content={content}
        allowedActions={allowed}
        act={act}
        problem={problem}
      />
    </ShowMomentsContext>,
  )
  return act
}

function renderTv(content: TowerDefenseView, moments: NumberedShowMoment[] = []) {
  render(
    <ShowMomentsContext value={moments}>
      <TowerDefenseSpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('tower defense blocks', () => {
  it('sums up the settings', () => {
    expect(summary({ seconds: 180, fieldMode: 'team', points: 20 })).toBe(
      '3:00 Min · Teamfeld · 20 Punkte',
    )
    expect(summary({ seconds: 120, fieldMode: 'player', points: 30 })).toBe(
      '2:00 Min · Feld je Spieler · 30 Punkte',
    )
  })

  it('shocks the owners of a broken field and saddens the losers', () => {
    expect(
      avatarCues({
        type: 'breakthrough',
        field: 'team:BLUE',
        sender: 'Anna',
        team: 'RED',
        fieldTeam: 'BLUE',
      }),
    ).toEqual([{ mood: 'shocked', team: 'BLUE' }])
    expect(
      avatarCues({
        type: 'breakthrough',
        field: 'player:Carla',
        sender: 'Anna',
        team: 'RED',
        fieldTeam: 'BLUE',
      }),
    ).toEqual([{ mood: 'shocked', player: 'Carla' }])
    expect(
      avatarCues({ type: 'finalWhistle', winners: ['RED'], breakthroughs: { RED: 7, BLUE: 4 } }),
    ).toEqual([{ mood: 'sad', team: 'BLUE' }])
  })
})

describe('TowerDefensePhoneView', () => {
  it('shows the own team field with the team fund and the field of the other team', () => {
    renderPhone(TEAM_ROUND)

    expect(screen.getByText('Teamkasse')).toBeVisible()
    expect(screen.getByTestId('coins')).toHaveTextContent('46')
    expect(screen.getByText('+4 je Sek.')).toBeVisible()
    expect(screen.getByText('Bei Team Blau')).toBeVisible()
    expect(screen.getByText('1 deiner Monster')).toBeVisible()
    expect(screen.getByLabelText('Durchbrüche: Rot 3, Blau 4')).toBeVisible()
  })

  it('previews a barrier with the longer way and builds only on Bauen', () => {
    const act = renderPhone(TEAM_ROUND)

    fireEvent.click(screen.getByRole('button', { name: /^Barriere/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Spalte 8, Reihe 7' }))

    expect(screen.getByText('Barriere hier: Weg +2 Plätze')).toBeVisible()
    expect(screen.getByTestId('preview')).toHaveAttribute('data-open', 'true')
    expect(act).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Bauen · 10' }))
    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'barrier', choice: at(8, 7, 15) })
  })

  it('shows a closed way in the preview and cannot build there', () => {
    const wall = Array.from({ length: 14 }, (_, column) => ({
      place: at(column + 2, 5, 15),
      kind: 'BARRIER' as const,
    }))
    const walled: TowerDefenseView = {
      ...TEAM_ROUND,
      fields: [
        field({ id: 'team:RED', coins: 46, buildings: wall, path: [] }),
        TEAM_ROUND.fields[1],
      ],
    }
    renderPhone(walled)

    fireEvent.click(screen.getByRole('button', { name: /^Barriere/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Spalte 1, Reihe 5' }))

    expect(screen.getByText('Hier nicht: Weg wäre zu')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Bauen · 10' })).toBeDisabled()
  })

  it('sends a monster at once and locks what the fund cannot pay', () => {
    const poor: TowerDefenseView = {
      ...TEAM_ROUND,
      fields: [{ ...TEAM_ROUND.fields[0], coins: 12 }, TEAM_ROUND.fields[1]],
    }
    const act = renderPhone(poor)

    expect(screen.getByRole('button', { name: /^Kanone/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^Barriere/ })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: /^Monster/ }))
    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'monster' })
  })

  it('shows a rejection under the buttons', () => {
    renderPhone(TEAM_ROUND, PLAYING, 'Dafür reichen die Münzen nicht.')

    expect(screen.getByRole('alert')).toHaveTextContent('Dafür reichen die Münzen nicht.')
  })

  it('shows the result instead of the buttons after the final whistle', () => {
    renderPhone({ ...TEAM_ROUND, phase: 'finalWhistle', winners: ['BLUE'] }, [])

    expect(screen.getByRole('status')).toHaveTextContent('Blau gewinnt 4 : 3')
    expect(screen.queryByRole('button', { name: /^Monster/ })).not.toBeInTheDocument()
  })

  it('shows the other own fields small with a field per player', () => {
    renderPhone({ ...TWELVE_FIELDS, me: 'Anna' })

    expect(screen.getByText('Bei Gina')).toBeVisible()
    const others = screen.getByRole('region', { name: 'Andere Felder' })
    expect(within(others).getAllByRole('img')).toHaveLength(10)
  })
})

describe('TowerDefenseSpectatorView', () => {
  it('shows both team fields with their players and funds', () => {
    renderTv({ ...TEAM_ROUND, me: null })

    const red = screen.getByRole('region', { name: 'Team Rot' })
    expect(within(red).getByText('Anna')).toBeVisible()
    expect(within(red).getByText('Teamkasse')).toBeVisible()
    expect(within(red).getByRole('img', { name: /Feld von Team Rot: 1 Kanonen/ })).toBeVisible()
    expect(screen.getByRole('region', { name: 'Team Blau' })).toBeVisible()
    expect(screen.getAllByTestId('monster')).toHaveLength(2)
  })

  it('shows twelve own fields, red left and blue right', () => {
    renderTv(TWELVE_FIELDS)

    expect(
      within(screen.getByRole('region', { name: 'Team Rot' })).getAllByRole('img', {
        name: /^Feld von/,
      }),
    ).toHaveLength(6)
    expect(
      within(screen.getByRole('region', { name: 'Team Blau' })).getAllByRole('img', {
        name: /^Feld von/,
      }),
    ).toHaveLength(6)
  })

  it('lets the goal of a broken field flash and shows the result after the whistle', () => {
    renderTv({ ...TEAM_ROUND, me: null, phase: 'finalWhistle', winners: ['RED', 'BLUE'] }, [
      {
        id: 5,
        moment: {
          type: 'roundEffect',
          roundType: 'towerDefense',
          effect: {
            type: 'breakthrough',
            field: 'team:BLUE',
            sender: 'Anna',
            team: 'RED',
            fieldTeam: 'BLUE',
          },
        },
      },
    ])

    expect(within(screen.getByTestId('field-team:BLUE')).getByTestId('goal-flash')).toBeTruthy()
    expect(within(screen.getByTestId('field-team:RED')).queryByTestId('goal-flash')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Unentschieden 3 : 4')
  })
})
