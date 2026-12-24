import type { Avatar, AvatarExtra, Team } from '@/generated/messages'
import { Button } from '@/components/ui/button'
import { AvatarFigure } from './AvatarFigure'
import { BUILDS, EXTRAS, HAIR_COLOURS, HAIRS, SKINS, TOP_COLOURS, TOPS } from './parts'
import { randomAvatar } from './randomAvatar'

const CHIP =
  'relative flex min-h-11 items-center rounded-md border-2 border-input px-3 text-sm font-semibold has-checked:border-gold has-checked:text-gold has-focus-visible:ring-2 has-focus-visible:ring-ring'

const EXCLUDING_EACH_OTHER: Partial<Record<AvatarExtra, AvatarExtra>> = {
  GLASSES: 'SUNGLASSES',
  SUNGLASSES: 'GLASSES',
}

function withExtra(extras: AvatarExtra[], extra: AvatarExtra, worn: boolean) {
  const others = extras.filter((other) => other !== extra && other !== EXCLUDING_EACH_OTHER[extra])
  return worn ? [...others, extra] : extras.filter((other) => other !== extra)
}

type AvatarBuilderProps = {
  avatar: Avatar
  team?: Team
  onChange: (avatar: Avatar) => void
}

export function AvatarBuilder({ avatar, team, onChange }: AvatarBuilderProps) {
  function choose<Part extends keyof Avatar>(part: Part) {
    return (id: Avatar[Part]) => onChange({ ...avatar, [part]: id })
  }

  return (
    // Every screen but a phone keeps the figure in view on the left beside the choices (issue 178).
    <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-8">
      <div className="flex items-center justify-center gap-4 md:sticky md:top-0 md:w-36 md:shrink-0 md:flex-col">
        <div className="w-28">
          <AvatarFigure avatar={avatar} team={team} name="Vorschau" />
        </div>
        <Button type="button" variant="secondary" onClick={() => onChange(randomAvatar())}>
          Zufall
        </Button>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Choices
          legend="Stufe"
          parts={BUILDS}
          chosen={avatar.build as keyof typeof BUILDS}
          onChoose={choose('build')}
        />
        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-2 text-sm font-medium">Hautfarbe</legend>
          {(['Natürlich', 'Fantasie'] as const).map((group) => (
            <Swatches
              key={group}
              legend={group}
              radioGroup="Hautfarbe"
              colours={entriesOf(SKINS).filter(([, skin]) => skin.group === group)}
              chosen={avatar.skin}
              onChoose={choose('skin')}
            />
          ))}
        </fieldset>
        <Choices
          legend="Frisur oder Kopfbedeckung"
          parts={HAIRS}
          chosen={avatar.hair}
          onChoose={choose('hair')}
        />
        <Swatches
          legend="Haarfarbe"
          colours={entriesOf(HAIR_COLOURS)}
          chosen={avatar.hairColour}
          onChoose={choose('hairColour')}
        />
        <Choices legend="Oberteil" parts={TOPS} chosen={avatar.top} onChoose={choose('top')} />
        <Swatches
          legend="Farbe des Oberteils"
          colours={entriesOf(TOP_COLOURS)}
          chosen={avatar.topColour}
          onChoose={choose('topColour')}
        />
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Extras</legend>
          <div className="flex flex-wrap gap-2">
            {entriesOf(EXTRAS).map(([id, extra]) => (
              <label key={id} className={CHIP}>
                <input
                  type="checkbox"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  checked={avatar.extras.includes(id)}
                  onChange={(event) =>
                    onChange({
                      ...avatar,
                      extras: withExtra(avatar.extras, id, event.target.checked),
                    })
                  }
                />
                {extra.name}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  )
}

type ChoicesProps<Id extends string> = {
  legend: string
  parts: Record<Id, { name: string }>
  chosen: Id
  onChoose: (id: Id) => void
}

function Choices<Id extends string>({ legend, parts, chosen, onChoose }: ChoicesProps<Id>) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {entriesOf(parts).map(([id, part]) => (
          <label key={id} className={CHIP}>
            <input
              type="radio"
              name={legend}
              className="absolute inset-0 cursor-pointer opacity-0"
              checked={chosen === id}
              onChange={() => onChoose(id)}
            />
            {part.name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type SwatchesProps<Id extends string> = {
  legend: string
  radioGroup?: string
  colours: [Id, { name: string; hex: string }][]
  chosen: Id
  onChoose: (id: Id) => void
}

function Swatches<Id extends string>({
  legend,
  radioGroup = legend,
  colours,
  chosen,
  onChoose,
}: SwatchesProps<Id>) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {colours.map(([id, colour]) => (
          <label
            key={id}
            className="relative size-11 rounded-full border-[3px] border-(--outline) has-checked:outline-3 has-checked:outline-offset-2 has-checked:outline-gold has-focus-visible:ring-2 has-focus-visible:ring-ring"
            style={{ backgroundColor: colour.hex }}
          >
            <input
              type="radio"
              name={radioGroup}
              aria-label={colour.name}
              className="absolute inset-0 cursor-pointer opacity-0"
              checked={chosen === id}
              onChange={() => onChoose(id)}
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function entriesOf<Id extends string, Part>(parts: Record<Id, Part>) {
  return Object.entries(parts) as [Id, Part][]
}
