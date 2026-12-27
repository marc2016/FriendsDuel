import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { ANSWERING, CHOOSING, REVEALED } from '@/rounds/quizCake/fixtures'
import { QuizCakeSpectatorView } from '@/rounds/quizCake/QuizCakeSpectatorView'

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <QuizCakeSpectatorView key="choosing" content={CHOOSING} />,
        <QuizCakeSpectatorView key="answering" content={ANSWERING} />,
        <QuizCakeSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
