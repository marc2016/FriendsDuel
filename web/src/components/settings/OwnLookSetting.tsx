import { useId } from 'react'
import { NativeSelect } from '@/components/ui/native-select'
import { LOOKS, type LookId } from '@/looks/looks'
import { chooseOwnLook, useOwnLook } from '@/looks/ownLook'
import { OtherSetting } from './fields'

const LIKE_THE_ROOM = 'room'

/** Chooses the look of this device alone, whatever look the room has. */
export function OwnLookSetting({ withHint = true }: { withHint?: boolean }) {
  const id = useId()
  const own = useOwnLook()
  return (
    <OtherSetting
      id={id}
      label="Look"
      hint={withHint ? 'So sieht das Spiel auf diesem Gerät aus.' : undefined}
    >
      <NativeSelect
        id={id}
        value={own ?? LIKE_THE_ROOM}
        onChange={({ target }) =>
          chooseOwnLook(target.value === LIKE_THE_ROOM ? undefined : (target.value as LookId))
        }
        className="w-44 max-w-full rounded-none border-4 bg-(--ink)"
      >
        <option value={LIKE_THE_ROOM}>Wie im Raum</option>
        {Object.values(LOOKS).map(({ id: look, name }) => (
          <option key={look} value={look}>
            {name}
          </option>
        ))}
      </NativeSelect>
    </OtherSetting>
  )
}
