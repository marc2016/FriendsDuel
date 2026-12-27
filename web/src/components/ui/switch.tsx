import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role' | 'onChange'> & {
  checked: boolean
  onSwitch: (on: boolean) => void
}

/** Turns something on or off at once: the knob is left when off and right on green when on. */
export function Switch({ onSwitch, className, ...props }: SwitchProps) {
  return (
    <input
      type="checkbox"
      role="switch"
      onChange={(event) => onSwitch(event.target.checked)}
      className={cn('pixel-switch', className)}
      {...props}
    />
  )
}
