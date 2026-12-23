import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { NumberSetting } from './fields'
import { SAVE_DELAY_MS } from './GamesSection'

type DelayedNumberSettingProps = Omit<ComponentProps<typeof NumberSetting>, 'onChange'> & {
  min: number
  max: number
  onSave: (value: number) => void
}

/**
 * A number of the room, saved by itself a moment after the last change, like the settings of the
 * rounds, or at once when the field goes away. Give it the saved value as key, so that a change from the room replaces the draft.
 */
export function DelayedNumberSetting({ value, onSave, ...setting }: DelayedNumberSettingProps) {
  const [draft, changeDraft] = useState(value)
  const pending = useRef<{ value: number; timer: number } | null>(null)
  const save = useRef(onSave)
  useEffect(() => {
    save.current = onSave
  }, [onSave])
  useEffect(
    () => () => {
      if (pending.current) {
        window.clearTimeout(pending.current.timer)
        save.current(pending.current.value)
        pending.current = null
      }
    },
    [],
  )
  return (
    <NumberSetting
      {...setting}
      value={draft}
      onChange={(next) => {
        changeDraft(next)
        window.clearTimeout(pending.current?.timer)
        pending.current = null
        if (Number.isInteger(next) && next >= setting.min && next <= setting.max) {
          const timer = window.setTimeout(() => {
            pending.current = null
            save.current(next)
          }, SAVE_DELAY_MS)
          pending.current = { value: next, timer }
        }
      }}
    />
  )
}
