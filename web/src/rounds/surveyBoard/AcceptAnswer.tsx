import { useState } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { SurveyBoardCorrection } from '@/generated/messages'

type AcceptAnswerProps = {
  correction: SurveyBoardCorrection
  onAccept: (position: number) => void
  problem?: string
}

export function AcceptAnswer({ correction, onAccept, problem }: AcceptAnswerProps) {
  const [choosing, setChoosing] = useState(false)
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-center">
      <Button
        type="button"
        variant="secondary"
        aria-expanded={choosing}
        onClick={() => setChoosing(!choosing)}
      >
        Doch richtig
      </Button>
      {choosing && (
        <div
          role="group"
          aria-label="Doch richtig"
          className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center"
        >
          <p className="wrap-anywhere">
            {correction.player}: „{correction.input}“
          </p>
          <div className="flex flex-wrap gap-2">
            {correction.hiddenPositions.map((position) => (
              <Button
                key={position}
                type="button"
                variant="secondary"
                onClick={() => onAccept(position)}
              >
                Platz {position}
              </Button>
            ))}
          </div>
          {problem && <Problem>{problem}</Problem>}
        </div>
      )}
    </div>
  )
}
