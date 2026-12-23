import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'
import { PixelIcon, type PixelIconName } from './PixelIcon'

/** The groups the settings of a round fall into, in the order they are shown. */
export const SETTINGS_GROUPS = ['Inhalt', 'Zeiten', 'Regeln'] as const
export type SettingsGroup = (typeof SETTINGS_GROUPS)[number]

const GROUP_ICONS: Record<SettingsGroup, PixelIconName> = {
  Inhalt: 'content',
  Zeiten: 'clock',
  Regeln: 'rules',
}

type Grouped = { group?: SettingsGroup }

type GroupedElement = ReactElement<Grouped & { label?: unknown; checked?: unknown }>

// A setting without a group of its own goes by what it is: yes or no and points are rules, times
// are times, everything else is content.
function groupOf(setting: GroupedElement): SettingsGroup {
  const { group, label, checked } = setting.props
  if (group) return group
  if (typeof checked === 'boolean') return 'Regeln'
  if (typeof label !== 'string') return 'Inhalt'
  if (/Sekunde|Minute|Dauer|Zeit/.test(label)) return 'Zeiten'
  if (/Punkte|Bonus/.test(label)) return 'Regeln'
  return 'Inhalt'
}

/**
 * Lays out the settings of a round in the groups Inhalt, Zeiten and Regeln. Each setting names its
 * group; a setting without one counts as Inhalt. Groups without settings are left out.
 */
export function SettingsGroups({ children }: { children: ReactNode }) {
  const settings = Children.toArray(children).filter(isValidElement) as GroupedElement[]
  const groups = SETTINGS_GROUPS.map(
    (group) => [group, settings.filter((setting) => groupOf(setting) === group)] as const,
  ).filter(([, members]) => members.length > 0)
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {groups.map(([group, members]) => (
        <section
          key={group}
          aria-label={group}
          className={cn(
            'panel flex flex-col gap-3 p-3',
            group === 'Regeln' && groups.length > 2 && 'lg:col-span-2',
          )}
        >
          <h4 className="flex items-center gap-2 font-display text-lg tracking-widest text-gold uppercase">
            <PixelIcon name={GROUP_ICONS[group]} className="size-5" />
            {group}
          </h4>
          {members}
        </section>
      ))}
    </div>
  )
}

type RowProps = { id: string; label: string; hint?: string; children: ReactNode }

function SettingRow({ id, label, hint, children }: RowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-col gap-1">
        <Label htmlFor={id}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {/* Every control ends at the right edge, also where it wraps below its label. */}
      <div className="ml-auto max-w-full">{children}</div>
    </div>
  )
}

type NumberSettingProps = Grouped & {
  id: string
  label: string
  hint?: string
  min?: number
  max?: number
  step?: number
  value: number
  onChange: (value: number) => void
}

const STEP_BUTTON =
  'frame-quiet flex size-10 shrink-0 items-center justify-center bg-secondary font-display text-xl text-secondary-foreground shadow-gloss hover:brightness-110 active:translate-y-0.5 disabled:opacity-50'

/** A whole number with − and + on either side; the field itself takes typing and arrow keys. */
export function NumberSetting({
  id,
  label,
  hint,
  min,
  max,
  step = 1,
  value,
  onChange,
}: NumberSettingProps) {
  const clamp = (next: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next))
  return (
    <SettingRow id={id} label={label} hint={hint}>
      <div className="flex items-stretch">
        {/* The field is the control for screen readers and keyboards; the buttons only help
            fingers, so they stay out of the tab order and the accessibility tree. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          disabled={min !== undefined && value <= min}
          className={STEP_BUTTON}
          onClick={() => onChange(clamp(value - step))}
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          required
          min={min}
          max={max}
          step={step}
          value={Number.isNaN(value) ? '' : value}
          onChange={(event) => onChange(event.target.valueAsNumber)}
          className="h-10 w-20 min-w-0 border-y-4 border-(--frame-quiet-side) bg-(--ink) px-1 text-center font-display text-lg text-gold outline-none [appearance:textfield] focus-visible:ring-2 focus-visible:ring-ring invalid:text-destructive [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          disabled={max !== undefined && value >= max}
          className={STEP_BUTTON}
          onClick={() => onChange(clamp((Number.isNaN(value) ? (min ?? 0) - step : value) + step))}
        >
          +
        </button>
      </div>
    </SettingRow>
  )
}

type SelectSettingProps = Grouped & {
  id: string
  label: string
  hint?: string
  value: string | number
  onChange: (value: string) => void
  children: ReactNode
}

export function SelectSetting({ id, label, hint, value, onChange, children }: SelectSettingProps) {
  return (
    <SettingRow id={id} label={label} hint={hint}>
      <NativeSelect
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-80 max-w-full rounded-none border-4 bg-(--ink)"
      >
        {children}
      </NativeSelect>
    </SettingRow>
  )
}

type SwitchSettingProps = Grouped & {
  id: string
  label: string
  hint?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** A yes or no as a pixel switch; underneath it stays a checkbox. */
export function SwitchSetting({ id, label, hint, checked, onChange }: SwitchSettingProps) {
  return (
    <SettingRow id={id} label={label} hint={hint}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="pixel-switch"
      />
    </SettingRow>
  )
}

type TextSettingProps = Grouped & {
  id: string
  label: string
  hint?: string
  children: ReactNode
}

/** Any other control, laid out like the rest: the label on the left, the control on the right. */
export function OtherSetting({ id, label, hint, children }: TextSettingProps) {
  return (
    <SettingRow id={id} label={label} hint={hint}>
      {children}
    </SettingRow>
  )
}
