import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { MatchView, RoomView, RoundAction, RoundView } from '@/generated/messages'
import {
  ADMIN_CHOOSES,
  NOT_RATED,
  ANY_AVATAR,
  ignoredInterventions,
  ignoredSettingsControls,
  seenBy,
} from '@/test/rooms'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { NO_CONNECTION } from '@/connection/socket'
import { MatchPage } from './MatchPage'
import { inMenu } from '@/test/phoneMenu'

vi.mock('@/rounds/roundTypes', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/rounds/roundTypes')>()
  return {
    ...original,
    ROUND_TYPE_BLOCKS: {
      ...original.ROUND_TYPE_BLOCKS,
      answerRound: {
        summary: () => '',
        SettingsFields: () => null,
        PhoneView: ({ allowedActions, act, problem }: PhoneViewProps) => (
          <>
            {allowedActions.includes('SUGGEST') && (
              <button type="button" onClick={() => act('SUGGEST', { choice: 3 })}>
                Feld 3 vorschlagen
              </button>
            )}
            {problem && <p role="alert">{problem}</p>}
          </>
        ),
        SpectatorView: () => null,
        answerField: { placeholder: 'Name der Kathedrale', maxLength: 80 },
      },
      numberRound: {
        summary: () => '',
        SettingsFields: () => null,
        PhoneView: () => null,
        SpectatorView: () => null,
        answerField: { placeholder: 'Deine Schätzung', maxLength: 13, kind: 'number' },
      },
    },
  }
})

const roomInRound: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND',
  serverTime: 1_000_000,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'FIXED' as const,
  preview: 'SHOWN' as const,
  advance: 'AUTOMATIC' as const,
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2, hidden: false },
  ],
  roundTypes: [
    {
      botsCanPlay: false,
      thinkingBotsCanPlay: false,
      id: 'testRound',
      name: 'Testrunde',
      defaultSettings: { points: 10 },
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
      steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
      lineup: 'EVERYONE' as const,
      level: 'BEGINNER' as const,
      minutes: 5,
    },
  ],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [
        {
          bot: null,
          nickname: 'Ben',
          admin: false,
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 10 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: {
      number: 2,
      count: 2,
      multiplier: 2,
      roundType: 'testRound',
      timeLimitStart: 995_000,
      deadline: 1_015_000,
      signalAt: null,
      atTurn: ['Anna', 'Ben'],
      everyoneAtTurn: true,
      allowedActions: ['BUZZ'],
      content: { firstBuzzer: null },
    },
    winner: null,
    upcoming: null,
    accepted: [],
    pause: null,
    roundSkipped: false,
    rounds: [],
    corrections: [],
    wheel: [],
    lead: null,
  },
}

describe('MatchPage', () => {
  it('shows the score of both teams, which round of how many runs and its multiplier', () => {
    renderMatch()

    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*10.*Blau\s*0/,
    )
    expect(screen.getByText('Runde 2 von 2')).toBeInTheDocument()
    expect(screen.getByText('Zählt ×2')).toBeInTheDocument()
  })

  it('names the game that runs above the number of the round', () => {
    renderMatch()

    const roundLine = screen.getByText('Runde 2 von 2').parentElement!
    expect(roundLine).toHaveTextContent(/^Testrunde\s*Runde 2 von 2$/)
  })

  it('puts the settings menu of the room admin into the menu of the control bar', () => {
    renderMatch({ room: seenBy(roomInRound, 'Anna') })

    const bar = screen.getByRole('region', { name: 'Bedienleiste Raum-Admin' })
    expect(within(bar).getByRole('button', { name: 'Admin-Menü' })).toBeInTheDocument()
    expect(inMenu('Einstellungen')).toBeInTheDocument()
  })

  it('stands on the studio stage together with the control bar of the room admin', () => {
    renderMatch({ room: seenBy(roomInRound, 'Anna') })

    const stage = screen.getByTestId('stage')
    expect(within(stage).getByRole('main')).toBeInTheDocument()
    expect(
      within(stage).getByRole('region', { name: 'Bedienleiste Raum-Admin' }),
    ).toBeInTheDocument()
  })

  it('frames the score with stage lights', () => {
    renderMatch()

    expect(
      within(screen.getByTestId('lit-panel')).getByRole('region', { name: 'Punktestand' }),
    ).toBeInTheDocument()
  })

  it('does not announce how often a round counts when it counts once', () => {
    renderMatch({ room: withRound({ multiplier: 1 }) })

    expect(screen.queryByText(/Zählt/)).toBeNull()
  })

  it('says that everyone is at turn when every player may act', () => {
    renderMatch()

    expect(screen.getByText('Am Zug: alle')).toBeInTheDocument()
  })

  it('says that everyone is at turn while a player who joined during the round cannot act', () => {
    renderMatch({ room: withRound({ atTurn: ['Anna'], everyoneAtTurn: true }) })

    expect(screen.getByText('Am Zug: alle')).toBeInTheDocument()
  })

  it('names the players at turn when not everyone may act', () => {
    renderMatch({
      room: withRound({ atTurn: ['Anna'], everyoneAtTurn: false, allowedActions: [] }),
    })

    expect(screen.getByText('Am Zug: Anna')).toBeInTheDocument()
  })

  it('names nobody at turn and shows no empty label while nobody is at turn and no time runs', () => {
    renderMatch({
      room: withRound({
        atTurn: [],
        everyoneAtTurn: false,
        allowedActions: [],
        timeLimitStart: null,
        deadline: null,
        signalAt: null,
      }),
    })

    expect(screen.queryByText(/Am Zug/)).toBeNull()
    expect(screen.queryByRole('timer', { name: 'Restzeit' })).toBeNull()
  })

  it('says that the round goes on by itself when time runs while nobody is at turn', () => {
    renderMatch({ room: withRound({ atTurn: [], everyoneAtTurn: false, allowedActions: [] }) })

    expect(screen.queryByText(/Am Zug/)).toBeNull()
    expect(screen.getByText('Gleich geht es weiter')).toBeInTheDocument()
    expect(screen.getByRole('timer', { name: 'Restzeit' })).toBeInTheDocument()
  })

  it('shows the viewer the compact podium of the own team with the figures of the teammates, and keeps the round and the buzzer at hand', async () => {
    const user = userEvent.setup()
    const onBuzz = vi.fn()
    renderMatch({ room: withTeammateOfBen(), onBuzz })

    const podium = screen.getByRole('region', { name: 'Team Blau' })
    expect(podium).toHaveAttribute('data-size', 'compact')
    expect(within(podium).getByRole('img', { name: 'Ben' })).toBeInTheDocument()
    expect(within(podium).getByRole('img', { name: 'Dana' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Team Rot' })).toBeNull()
    expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Wer buzzert zuerst?')
    await user.click(screen.getByRole('button', { name: 'Buzzer' }))
    expect(onBuzz).toHaveBeenCalledOnce()
  })

  it('puts the teammate at turn under the spotlight on the own podium', () => {
    const withDana = withTeammateOfBen()
    const danaAtTurn = {
      ...withRound({ atTurn: ['Dana'], everyoneAtTurn: false }),
      teams: withDana.teams,
    }

    renderMatch({ room: danaAtTurn })

    const podium = screen.getByRole('region', { name: 'Team Blau' })
    const seatOf = (nickname: string) =>
      within(podium).getByRole('img', { name: nickname }).closest('li')!
    expect(within(seatOf('Dana')).getByTestId('podium-spotlight')).toBeInTheDocument()
    expect(within(seatOf('Ben')).queryByTestId('podium-spotlight')).toBeNull()
  })

  it('lets the viewer buzz when the round allows it', async () => {
    const user = userEvent.setup()
    const onBuzz = vi.fn()
    renderMatch({ onBuzz })

    await user.click(screen.getByRole('button', { name: 'Buzzer' }))

    expect(onBuzz).toHaveBeenCalledOnce()
  })

  it('offers no buzzer when the round allows the viewer no action', () => {
    renderMatch({
      room: withRound({ atTurn: ['Anna'], everyoneAtTurn: false, allowedActions: [] }),
    })

    expect(screen.queryByRole('button', { name: 'Buzzer' })).toBeNull()
  })

  it('offers an answer field with send button only to the player who may answer right now', () => {
    const annaMayAnswer = withRound({
      roundType: 'answerRound',
      atTurn: ['Anna'],
      everyoneAtTurn: false,
      content: {},
    })
    const anna = renderMatch({
      room: seenBy(withAllowedActions(annaMayAnswer, ['ANSWER']), 'Anna'),
    })
    expect(screen.getByRole('textbox', { name: 'Antwort' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abschicken' })).toBeInTheDocument()
    anna.unmount()

    renderMatch({ room: seenBy(withAllowedActions(annaMayAnswer, []), 'Ben') })

    expect(screen.queryByRole('textbox', { name: 'Antwort' })).toBeNull()
  })

  it('offers a number field when the round type asks for one and sends the digits', async () => {
    const user = userEvent.setup()
    const onAct = vi.fn()
    const room = seenBy(
      withAllowedActions(
        withRound({
          roundType: 'numberRound',
          atTurn: ['Anna'],
          everyoneAtTurn: false,
          content: {},
        }),
        ['ANSWER'],
      ),
      'Anna',
    )
    renderMatch({ room, onAct })
    const field = screen.getByRole('textbox', { name: 'Antwort' })
    expect(field).toHaveAttribute('inputmode', 'numeric')
    expect(field).toHaveAttribute('placeholder', 'Deine Schätzung')

    await user.type(field, '2400000')
    expect(field).toHaveValue('2.400.000')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(onAct).toHaveBeenCalledExactlyOnceWith('ANSWER', { text: '2400000' })
  })

  it('keeps a text field for a round type that asks for none', () => {
    renderMatch({ room: annaMayAnswer() })

    expect(screen.getByRole('textbox', { name: 'Antwort' })).not.toHaveAttribute('inputmode')
  })

  it('sends the typed answer as an action in the round', async () => {
    const user = userEvent.setup()
    const onAct = vi.fn()
    renderMatch({ room: annaMayAnswer(), onAct })

    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(onAct).toHaveBeenCalledExactlyOnceWith('ANSWER', { text: 'Kölner Dom' })
  })

  it('shows the rejection of an answer below the answer field, also to the room admin', () => {
    renderMatch({ room: annaMayAnswer(), problem: 'Die Eingabe ist zu lang.' })

    expect(
      within(screen.getByRole('region', { name: 'Eingabe' })).getByRole('alert'),
    ).toHaveTextContent('Die Eingabe ist zu lang.')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('shows the rejection of an answer only once below the answer field while the room admin may also accept answers', async () => {
    const user = userEvent.setup()
    const room = withAllowedActions(annaMayAnswer(), ['ANSWER', 'ACCEPT_ANSWER'])
    const page = renderMatch({ room })
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    page.rerender(matchPage({ room, problem: 'Die Antwort ist zu lang.' }))

    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(
      within(screen.getByRole('region', { name: 'Eingabe' })).getByRole('alert'),
    ).toHaveTextContent('Die Antwort ist zu lang.')
  })

  it('keeps the backdrop behind a running game still', () => {
    renderMatch()

    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-still', 'true')
  })

  it('shows a player of the test round the buzzer but no answer field', () => {
    renderMatch()

    expect(screen.getByRole('button', { name: 'Buzzer' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Antwort' })).toBeNull()
  })

  it('lets the phone view of the round type send its own actions with the actions allowed to the viewer', async () => {
    const user = userEvent.setup()
    const onAct = vi.fn()
    renderMatch({ room: withAllowedActions(annaMayAnswer(), ['SUGGEST']), onAct })

    await user.click(screen.getByRole('button', { name: 'Feld 3 vorschlagen' }))

    expect(onAct).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 3 })
  })

  it('shows the rejection of an action sent by the phone view of the round type only there', async () => {
    const user = userEvent.setup()
    for (const viewer of ['Anna', 'Ben']) {
      const room = seenBy(withAllowedActions(annaMayAnswer(), ['BUZZ', 'SUGGEST']), viewer)
      const page = renderMatch({ room })
      await user.click(screen.getByRole('button', { name: 'Feld 3 vorschlagen' }))

      page.rerender(matchPage({ room, problem: 'Dieser Platz ist schon vergeben.' }))

      expect(screen.getAllByRole('alert')).toHaveLength(1)
      expect(
        within(screen.getByRole('region', { name: 'Runde' })).getByRole('alert'),
      ).toHaveTextContent('Dieser Platz ist schon vergeben.')
      page.unmount()
    }
  })

  it('shows the rejection of an intervention on the page while the room admin may accept answers', async () => {
    const user = userEvent.setup()
    const room = withAllowedActions(annaMayAnswer(), ['ACCEPT_ANSWER'])
    const page = renderMatch({ room })
    await user.click(inMenu('Anhalten'))

    page.rerender(matchPage({ room, problem: 'Das Spiel ist schon angehalten.' }))

    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(within(screen.getByRole('main')).getByRole('alert')).toHaveTextContent(
      'Das Spiel ist schon angehalten.',
    )
  })

  it('shows the rejection of a late buzz at the buzzer although the round type offers its own input', async () => {
    const user = userEvent.setup()
    for (const viewer of ['Anna', 'Ben']) {
      const page = renderMatch({
        room: seenBy(withAllowedActions(annaMayAnswer(), ['BUZZ']), viewer),
      })
      await user.click(screen.getByRole('button', { name: 'Buzzer' }))

      page.rerender(
        matchPage({
          room: seenBy(withAllowedActions(annaMayAnswer(), ['SUGGEST']), viewer),
          problem: 'Das ist gerade nicht erlaubt.',
        }),
      )

      expect(screen.getAllByRole('alert')).toHaveLength(1)
      expect(within(screen.getByRole('region', { name: 'Runde' })).queryByRole('alert')).toBeNull()
      expect(within(screen.getByRole('main')).getByRole('alert')).toHaveTextContent(
        'Das ist gerade nicht erlaubt.',
      )
      page.unmount()
    }
  })

  it('brings no sent answer back into the answer field when an intervention is rejected', async () => {
    const user = userEvent.setup()
    const room = withAllowedActions(annaMayAnswer(), ['ANSWER'])
    const page = renderMatch({ room })
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))
    const nextView = withAllowedActions(annaMayAnswer(), ['ANSWER'])
    page.rerender(matchPage({ room: nextView }))
    await user.click(inMenu('Anhalten'))

    page.rerender(matchPage({ room: nextView, problem: 'Das Spiel ist schon angehalten.' }))

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('')
  })

  it('shows the rejection of an action of the phone view at the platform once the round no longer offers that action', async () => {
    const user = userEvent.setup()
    for (const viewer of ['Anna', 'Ben']) {
      const page = renderMatch({
        room: seenBy(withAllowedActions(annaMayAnswer(), ['BUZZ', 'SUGGEST']), viewer),
      })
      await user.click(screen.getByRole('button', { name: 'Feld 3 vorschlagen' }))
      const withoutSuggestions = seenBy(withAllowedActions(annaMayAnswer(), ['BUZZ']), viewer)
      page.rerender(matchPage({ room: withoutSuggestions }))

      page.rerender(
        matchPage({ room: withoutSuggestions, problem: 'Das ist gerade nicht erlaubt.' }),
      )

      expect(screen.getAllByRole('alert')).toHaveLength(1)
      expect(within(screen.getByRole('region', { name: 'Runde' })).queryByRole('alert')).toBeNull()
      expect(within(screen.getByRole('main')).getByRole('alert')).toHaveTextContent(
        'Das ist gerade nicht erlaubt.',
      )
      page.unmount()
    }
  })

  it('shows a failed send of the phone view at the platform, not in the phone view or the answer field', async () => {
    const user = userEvent.setup()
    for (const viewer of ['Anna', 'Ben']) {
      const room = seenBy(withAllowedActions(annaMayAnswer(), ['ANSWER', 'SUGGEST']), viewer)
      const page = renderMatch({ room })
      await user.click(screen.getByRole('button', { name: 'Feld 3 vorschlagen' }))

      page.rerender(matchPage({ room, problem: NO_CONNECTION }))

      expect(screen.getAllByRole('alert')).toHaveLength(1)
      expect(within(screen.getByRole('region', { name: 'Runde' })).queryByRole('alert')).toBeNull()
      expect(
        within(screen.getByRole('region', { name: 'Eingabe' })).queryByRole('alert'),
      ).toBeNull()
      page.unmount()
    }
  })

  it('takes placeholder and length of the answer field from the round type', () => {
    renderMatch({ room: annaMayAnswer() })

    const field = screen.getByRole('textbox', { name: 'Antwort' })
    expect(field).toHaveAttribute('placeholder', 'Name der Kathedrale')
    expect(field).toHaveAttribute('maxlength', '80')
  })

  it('shows the content of the round with the phone view of its round type', () => {
    renderMatch({ room: withRound({ content: { firstBuzzer: 'Anna' } }) })

    expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Anna war zuerst')
  })

  it('asks who buzzes first while nobody has buzzed in the test round', () => {
    renderMatch()

    expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Wer buzzert zuerst?')
  })

  it('keeps the remaining time where it stood when the game was paused', () => {
    renderMatch({
      room: withMatch({
        pause: {
          since: 1_003_000,
          missingTeams: [],
          forMissingTeam: false,
          intro: false,
          reading: false,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    })

    expect(screen.getByRole('timer', { name: 'Restzeit' })).toHaveTextContent('12 s')
  })

  it('asks the player to read a new question before answering it', () => {
    renderMatch({
      room: withMatch({
        pause: {
          since: 1_000_000,
          missingTeams: [],
          forMissingTeam: false,
          intro: false,
          reading: true,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: 1_004_000,
        },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent('Gleich kannst du antworten')
    expect(screen.getByText('Erst lesen, dann antworten')).toBeInTheDocument()
    expect(screen.queryByText(/angehalten/)).toBeNull()
  })

  it('names nobody at turn while the game is paused', () => {
    const paused = withRound({ atTurn: [], everyoneAtTurn: false })
    renderMatch({
      room: {
        ...paused,
        match: {
          ...paused.match!,
          pause: {
            since: 1_003_000,
            missingTeams: [],
            forMissingTeam: false,
            intro: false,
            reading: false,
            standings: false,
            introEndsAt: null,
            greetingStartsAt: null,
            greetings: [],
            endsAt: null,
          },
        },
      },
    })

    expect(screen.queryByText(/Am Zug/)).toBeNull()
  })

  it('tells every player that the game is paused', () => {
    renderMatch({
      room: withMatch({
        pause: {
          since: 1_003_000,
          missingTeams: [],
          forMissingTeam: false,
          intro: false,
          reading: false,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent('Das Spiel ist angehalten.')
  })

  it('names a team that went missing while the game was paused for another reason', () => {
    renderMatch({
      room: withMatch({
        pause: {
          since: 1_003_000,
          missingTeams: ['BLUE'],
          forMissingTeam: false,
          intro: false,
          reading: false,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das Spiel ist angehalten. Team Blau fehlt.',
    )
  })

  it('tells every player that the game is paused because a team is missing', () => {
    renderMatch({
      room: withMatch({
        pause: {
          since: 1_003_000,
          missingTeams: ['BLUE'],
          forMissingTeam: true,
          intro: false,
          reading: false,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das Spiel ist angehalten, weil Team Blau fehlt.',
    )
  })

  it('shows the room admin the control bar for interventions', () => {
    renderMatch({ room: seenBy(roomInRound, 'Anna') })

    expect(screen.getByRole('region', { name: 'Bedienleiste Raum-Admin' })).toBeInTheDocument()
  })

  it('offers the room admin during a round the settings menu with all five sections, whose opening leaves the round running', async () => {
    const user = userEvent.setup()
    const interventions = ignoredInterventions()
    renderMatch({ room: seenBy(roomInRound, 'Anna'), interventions })

    await user.click(inMenu('Einstellungen'))

    const menu = screen.getByRole('dialog', { name: 'Spielleitung' })
    expect(
      within(menu)
        .getAllByRole('tab')
        .map((tab) => tab.querySelector('span')?.textContent),
    ).toEqual(['Raum', 'Playlist', 'Spiele', 'Spieler', 'Punkte'])
    for (const intervention of Object.values(interventions)) {
      expect(intervention).not.toHaveBeenCalled()
    }
  })

  it('shows a player without the role room admin why the server rejected an action', () => {
    renderMatch({ problem: 'Das Spiel ist angehalten.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Das Spiel ist angehalten.')
  })

  it('offers a player without the role room admin no settings menu', () => {
    renderMatch()

    expect(screen.queryByRole('button', { name: 'Admin-Menü' })).toBeNull()
  })

  it('shows a player without the role room admin no control bar', () => {
    renderMatch()

    expect(screen.queryByRole('region', { name: 'Bedienleiste Raum-Admin' })).toBeNull()
  })

  it('names both teams in the plural when both are missing', () => {
    renderMatch({
      room: withMatch({
        pause: {
          since: 1_003_000,
          missingTeams: ['RED', 'BLUE'],
          forMissingTeam: true,
          intro: false,
          reading: false,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das Spiel ist angehalten, weil Team Rot und Team Blau fehlen.',
    )
  })
})

function withTeammateOfBen(): RoomView {
  const [red, blue] = roomInRound.teams
  const dana = {
    nickname: 'Dana',
    admin: false,
    self: false,
    connected: true,
    avatar: ANY_AVATAR,
    bot: null,
  }
  return { ...roomInRound, teams: [red, { ...blue, players: [...blue.players, dana] }] }
}

function withMatch(changes: Partial<MatchView>): RoomView {
  return { ...roomInRound, match: { ...roomInRound.match!, ...changes } }
}

function annaMayAnswer(): RoomView {
  return seenBy(
    withAllowedActions(
      withRound({ roundType: 'answerRound', atTurn: ['Anna'], everyoneAtTurn: false, content: {} }),
      ['ANSWER'],
    ),
    'Anna',
  )
}

function withAllowedActions(room: RoomView, allowedActions: RoundAction[]): RoomView {
  return { ...room, match: { ...room.match!, round: { ...room.match!.round!, allowedActions } } }
}

function withRound(changes: Partial<RoundView>): RoomView {
  return {
    ...roomInRound,
    match: { ...roomInRound.match!, round: { ...roomInRound.match!.round!, ...changes } },
  }
}

function renderMatch(props: Partial<ComponentProps<typeof MatchPage>> = {}) {
  return render(matchPage(props))
}

function matchPage(props: Partial<ComponentProps<typeof MatchPage>> = {}) {
  return (
    <MatchPage
      room={roomInRound}
      serverClockOffset={0}
      onBuzz={vi.fn()}
      onAct={vi.fn()}
      interventions={ignoredInterventions()}
      settingsControls={ignoredSettingsControls()}
      {...props}
    />
  )
}
