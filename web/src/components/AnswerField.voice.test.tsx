import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { startRecording } from '@/speech/recorder'
import { textOf } from '@/speech/spokenAnswers'
import { rememberSpeaking, speaksAnswers } from '@/speech/voiceHabit'
import { AnswerField } from './AnswerField'

vi.mock('@/speech/recorder')
vi.mock('@/speech/spokenAnswers')

const WAV = new ArrayBuffer(4)
let resolveFinished: (wav: ArrayBuffer | null) => void
let recording: { finished: Promise<ArrayBuffer | null>; finish: () => void; callOff: () => void }

beforeEach(() => {
  window.localStorage.clear()
  const finished = new Promise<ArrayBuffer | null>((resolve) => {
    resolveFinished = resolve
  })
  recording = {
    finished,
    finish: vi.fn(() => resolveFinished(WAV)),
    callOff: vi.fn(() => resolveFinished(null)),
  }
  vi.mocked(startRecording).mockReset().mockResolvedValue(recording)
  vi.mocked(textOf).mockReset().mockResolvedValue('Kaffee kochen')
})

function answerField(atOnce = false, onSubmit = vi.fn()) {
  const fieldIn = (turn: string) => (
    <AnswerField
      placeholder="Antwort eingeben"
      maxLength={80}
      view={1}
      onSubmit={onSubmit}
      voice={{ service: 'Mistral', atOnce: () => atOnce, turn, longestMillis: () => 5000 }}
    />
  )
  const field = render(fieldIn('1'))
  return { onSubmit, ...field, nextTurn: () => field.rerender(fieldIn('2')) }
}

const microphone = () => screen.getByRole('button', { name: 'Antwort sprechen' })

describe('AnswerField with a microphone', () => {
  it('sends what the player said without asking again', async () => {
    const user = userEvent.setup()
    const { onSubmit } = answerField()

    await user.click(microphone())
    expect(screen.getByRole('status')).toHaveTextContent('Ich höre zu …')
    await user.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(textOf).toHaveBeenCalledWith(WAV)
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('Kaffee kochen')
  })

  it('says where the recording goes until the player has spoken once', async () => {
    const user = userEvent.setup()
    const { unmount } = answerField()
    expect(screen.getByText(/Die Aufnahme geht an Mistral/)).toBeInTheDocument()

    await user.click(microphone())
    await user.click(screen.getByRole('button', { name: 'Fertig' }))
    unmount()
    answerField()

    expect(screen.queryByText(/Die Aufnahme geht an Mistral/)).not.toBeInTheDocument()
  })

  it('opens the microphone right after the buzz only for a player who speaks', async () => {
    const { unmount } = answerField(true)
    expect(startRecording).not.toHaveBeenCalled()
    unmount()

    rememberSpeaking(true)
    answerField(true)

    expect(await screen.findByText('Ich höre zu …')).toBeInTheDocument()
  })

  it('lets the player type instead and then leaves the microphone closed', async () => {
    const user = userEvent.setup()
    const { onSubmit } = answerField()
    await user.click(microphone())

    await user.click(screen.getByRole('button', { name: 'Lieber tippen' }))

    expect(recording.callOff).toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: 'Antwort' })).toBeInTheDocument()
    expect(speaksAnswers()).toBe(false)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('brings the text field back when nothing was understood', async () => {
    const user = userEvent.setup()
    vi.mocked(textOf).mockResolvedValue('')
    const { onSubmit } = answerField()
    await user.click(microphone())
    await user.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Das war nicht zu verstehen.')
    expect(screen.getByRole('textbox', { name: 'Antwort' })).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('brings the text field back when nobody could be asked', async () => {
    const user = userEvent.setup()
    vi.mocked(textOf).mockRejectedValue(new Error('status 503'))
    answerField()
    await user.click(microphone())
    await user.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Das war nicht zu verstehen.')
  })

  it('tells the player to type without the permission for the microphone', async () => {
    const user = userEvent.setup()
    vi.mocked(startRecording).mockRejectedValue(new DOMException('', 'NotAllowedError'))
    answerField()

    await user.click(microphone())

    expect(screen.getByRole('alert')).toHaveTextContent('Das Mikrofon ist nicht freigegeben.')
    expect(speaksAnswers()).toBe(false)
  })

  it('drops what was said in a turn that is over', async () => {
    const user = userEvent.setup()
    let understood: (text: string) => void = () => {}
    vi.mocked(textOf).mockReturnValue(new Promise((resolve) => (understood = resolve)))
    const { onSubmit, nextTurn } = answerField()
    await user.click(microphone())
    await user.click(screen.getByRole('button', { name: 'Fertig' }))

    nextTurn()
    await act(async () => understood('Kaffee kochen'))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: 'Antwort' })).toBeInTheDocument()
  })

  it('closes the microphone when the answer time is over', async () => {
    const user = userEvent.setup()
    const { onSubmit, unmount } = answerField()
    await user.click(microphone())

    unmount()
    await act(async () => resolveFinished(WAV))

    expect(recording.callOff).toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
