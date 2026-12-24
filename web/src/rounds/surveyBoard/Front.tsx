import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import type { SurveyBoardView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES } from '@/rounds/surveyBoard/teamNames'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

function whoActs({ phase, front, actor, stealingTeam }: SurveyBoardView) {
  switch (phase) {
    case 'INTRO':
      return 'Gleich geht’s los'
    case 'BUZZING':
      return `${front.RED} und ${front.BLUE} buzzern`
    case 'FACEOFF_ANSWER':
      return `${actor} antwortet`
    case 'TEAM_TURN':
      return `${actor} ist am Zug`
    case 'STEALING':
      return `Team ${TEAM_NAMES[stealingTeam!]} klaut, ${actor} reicht ein`
    case 'VERDICT':
      return actor && `Als Nächstes: ${actor}`
    case 'REVEAL':
      return 'Auflösung'
    case 'DONE':
      return null
  }
}

/** One of the two at the buzzer; a large screen lights them up at their desks instead. */
function DuelFigure({ nickname }: { nickname: string | undefined }) {
  const player = useRoomPlayer(nickname)
  return (
    player && (
      <span
        aria-hidden="true"
        className="block h-12 shrink-0 md:hidden [&>svg]:h-full [&>svg]:w-auto"
      >
        <AvatarFigure avatar={player.avatar} team={player.team} name={nickname!} />
      </span>
    )
  )
}

export function Front({ view }: { view: SurveyBoardView }) {
  const { RED: red, BLUE: blue } = view.front
  const sentence = whoActs(view)
  const buzz = useLatestEffect('buzzed')
  return (
    <div className="flex flex-col items-center gap-x-6 text-center md:flex-row md:justify-center">
      <p className="flex items-center gap-2">
        <DuelFigure nickname={red} />
        <span>
          Vorne: {red} ({TEAM_NAMES.RED}) gegen {blue} ({TEAM_NAMES.BLUE})
        </span>
        <DuelFigure nickname={blue} />
      </p>
      {sentence && (
        <p
          key={buzz?.id ?? 'no buzz'}
          className={cn('text-[1.125em] font-bold', buzz && 'motion-safe:animate-pop')}
        >
          {sentence}
        </p>
      )}
      {view.rankToBeat !== null && <p>Zu schlagen: Platz {view.rankToBeat}</p>}
    </div>
  )
}
