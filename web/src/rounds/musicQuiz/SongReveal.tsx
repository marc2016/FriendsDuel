import type { MusicQuizView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES } from '@/rounds/musicQuiz/texts'

type Reveal = NonNullable<MusicQuizView['reveal']>

export function DeezerSource({ reveal, className }: { reveal: Reveal; className?: string }) {
  return (
    <p className={cn('text-muted-foreground', className)}>
      Hörprobe:{' '}
      <a href={reveal.deezerLink} target="_blank" rel="noreferrer" className="underline">
        Deezer
      </a>
    </p>
  )
}

export function Cover({ reveal, className }: { reveal: Reveal; className?: string }) {
  return (
    <img
      src={reveal.coverUrl}
      alt={`Cover von „${reveal.title}“`}
      className={cn(
        'aspect-square border-[0.2em] border-gold object-cover [image-rendering:pixelated]',
        className,
      )}
    />
  )
}

export function WinnerLine({ view, reveal }: { view: MusicQuizView; reveal: Reveal }) {
  if (reveal.winner === null || reveal.winnerTeam === null) {
    return <>Niemand hat das Lied erkannt.</>
  }
  const team = `Team ${TEAM_NAMES[reveal.winnerTeam]}`
  if (reveal.accepted !== null) {
    return (
      <>
        {reveal.winner}s Antwort „{view.wrongAnswers[reveal.accepted]?.text}“ wurde anerkannt:{' '}
        {reveal.points} Punkte für {team}
      </>
    )
  }
  return (
    <>
      {reveal.winner} hat es erkannt: {reveal.points} Punkte für {team}
    </>
  )
}

export function Confusions({ reveal, className }: { reveal: Reveal; className?: string }) {
  if (reveal.confusions.length === 0) {
    return null
  }
  return (
    <p className={cn('text-muted-foreground', className)}>
      Oft verwechselt mit: {reveal.confusions.join(', ')}
    </p>
  )
}
