import { useId } from 'react'
import { switchCrtFilter, useCrtFilter } from '@/looks/crtFilter'
import { useLook } from '@/looks/lookContext'
import { SwitchSetting } from './fields'

/** Switches the picture of a tube television on this device. Only Pixel has one. */
export function CrtFilterSetting({ withHint = true }: { withHint?: boolean }) {
  const id = useId()
  const on = useCrtFilter()
  if (useLook() !== 'pixel') return null
  return (
    <SwitchSetting
      id={id}
      label="CRT-Filter"
      hint={
        withHint
          ? 'Bild wie auf einem alten Röhrenfernseher. Gilt nur für dieses Gerät.'
          : undefined
      }
      checked={on}
      onChange={switchCrtFilter}
    />
  )
}
