import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { ConfettiBombSpectatorView } from '@/rounds/confettiBomb/ConfettiBombSpectatorView'
import { BombFrontPanel } from '@/rounds/confettiBomb/BombFrontPanel'
import { ManualPage } from '@/rounds/confettiBomb/ManualPage'
import { FRONTS, PAGES, bombView } from '@/rounds/confettiBomb/fixtures'

/** The bomb, then what each side sees, and the first lamp turns green. */
export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <ConfettiBombSpectatorView key="start" content={bombView()} />,
        <div
          key="split"
          className="flex h-full w-full flex-col justify-center gap-[2cqmin] overflow-hidden p-[2cqmin] text-round-caption"
        >
          <p className="text-center">Ben sieht das – und Carla liest das:</p>
          <div className="grid grid-cols-2 items-center gap-[2cqmin]">
            <BombFrontPanel front={FRONTS.wires} selectedWire={1} />
            <ManualPage page={PAGES.wires} howTo={false} />
          </div>
        </div>,
        <ConfettiBombSpectatorView
          key="solved"
          content={bombView({ solved: 1, module: 2, kind: 'SYMBOLS', operator: 'Carla' })}
        />,
      ]}
    />
  )
}
