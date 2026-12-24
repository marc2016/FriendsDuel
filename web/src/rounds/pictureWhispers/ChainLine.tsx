import type { PictureWhispersTask } from '@/generated/messages'

/** Whose chain the player works on and how far it is. */
export function ChainLine({ task }: { task: PictureWhispersTask }) {
  return (
    <p className="text-center wrap-anywhere">
      Kette von {task.chainOf} · Schritt {task.stepNumber} von {task.stepCount}
    </p>
  )
}
