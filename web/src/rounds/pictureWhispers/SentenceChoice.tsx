import { OwnAnswer } from '@/components/OwnWallTexts'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { PictureWhispersOffer } from '@/generated/messages'
import { WaitingForOthers } from '@/rounds/pictureWhispers/WaitingForOthers'

type SentenceChoiceProps = {
  offer: PictureWhispersOffer
  onChoose: (number: number) => void
  problem?: string
}

/** The start sentences offered to the player, or the one they chose. */
export function SentenceChoice({ offer, onChoose, problem }: SentenceChoiceProps) {
  if (offer.chosen !== null) {
    return (
      <div className="flex flex-col gap-3">
        <OwnAnswer label="Dein Satz">{offer.sentences[offer.chosen - 1]}</OwnAnswer>
        <WaitingForOthers />
      </div>
    )
  }
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 md:gap-5">
      <h2 className="text-center text-2xl leading-tight font-bold md:text-4xl">
        Mit welchem Satz fängst du an?
      </h2>
      {offer.sentences.map((sentence, index) => (
        <Button
          key={index}
          variant="secondary"
          className="h-auto min-h-16 px-4 py-3 text-xl whitespace-normal md:text-2xl"
          onClick={() => onChoose(index + 1)}
        >
          {sentence}
        </Button>
      ))}
      {problem && <Problem>{problem}</Problem>}
    </div>
  )
}
