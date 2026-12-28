import type { SiteGameView, SiteSettingsView } from '@/generated/messages'
import { PixelSign } from '@/looks/PixelSign'
import { STAR } from '@/looks/star'
import { Section, SwitchCard } from '@/pages/siteAdmin/parts'

// These two have a switch of their own, which also takes its first value from the server.
const WITH_OWN_SWITCH = ['testRound', 'musicQuiz']

export type GameControls = {
  onSwitchGame: (game: string, enabled: boolean) => void
  onSwitchTestRound: (enabled: boolean) => void
  onSwitchMusicQuiz: (enabled: boolean) => void
}

const AVERAGE = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function Games({
  siteSettings,
  onSwitchGame,
  onSwitchTestRound,
  onSwitchMusicQuiz,
}: GameControls & { siteSettings?: SiteSettingsView }) {
  const gameWithId = (id: string) => siteSettings?.games.find((game) => game.id === id)
  return (
    <Section title="Spiele">
      <p className="text-muted-foreground">
        Ein ausgeschaltetes Spiel lässt sich in keinem Raum mehr auswählen. Runden, die schon in
        einer Playlist stehen, bleiben spielbar. Die Sterne sind der Durchschnitt aller Bewertungen,
        die Spieler nach dem Spiel abgegeben haben.
      </p>
      {siteSettings && (
        <div className="grid gap-4 xl:grid-cols-2">
          {siteSettings.games
            .filter((game) => !WITH_OWN_SWITCH.includes(game.id))
            .map((game) => (
              <SwitchCard
                key={game.id}
                title={game.name}
                on={game.switchedOn}
                onSwitch={(on) => onSwitchGame(game.id, on)}
              >
                <Score game={game} />
                {game.switchedOn && game.obstacle && `Wird nicht angeboten: ${game.obstacle}`}
              </SwitchCard>
            ))}
          <SwitchCard
            title="Musikquiz"
            on={siteSettings.musicQuizEnabled}
            onSwitch={onSwitchMusicQuiz}
          >
            <Score game={gameWithId('musicQuiz')} />
            Spielt 30-Sekunden-Hörproben von Deezer ab, gedacht für den privaten Spieleabend. Lies
            vor dem Einschalten die{' '}
            <a
              className="underline"
              href="https://developers.deezer.com/guidelines"
              target="_blank"
              rel="noreferrer"
            >
              Bedingungen von Deezer
            </a>{' '}
            und die{' '}
            <a
              className="underline"
              href="https://support.deezer.com/hc/en-gb/articles/360011538897-Deezer-FAQs-For-Developers"
              target="_blank"
              rel="noreferrer"
            >
              Entwickler-FAQ
            </a>
            . Eingeschaltet steht es in jedem Raum zur Auswahl.
          </SwitchCard>
          <SwitchCard
            title="Testrunde"
            on={siteSettings.testRoundEnabled}
            onSwitch={onSwitchTestRound}
          >
            <Score game={gameWithId('testRound')} />
            Nur zur Prüfung der Plattform. Eingeschaltet steht sie in jedem Raum zur Auswahl.
          </SwitchCard>
        </div>
      )}
    </Section>
  )
}

function Score({ game }: { game?: SiteGameView }) {
  if (!game) return null
  if (game.averageRating === null) {
    return <span className="block">Noch keine Bewertung</span>
  }
  return (
    <span className="block">
      <span className="font-semibold text-gold">
        <PixelSign rows={STAR} className="mr-1 inline size-4 align-[-0.15em]" />
        {AVERAGE.format(game.averageRating)} von 5
      </span>{' '}
      ({game.ratings === 1 ? '1 Bewertung' : `${game.ratings} Bewertungen`})
    </span>
  )
}
