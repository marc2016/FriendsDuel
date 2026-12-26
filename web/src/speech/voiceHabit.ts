const STORAGE_NAME = 'friendsduel.speaksAnswers'

/** Whether this player last answered by voice: then the microphone opens right after a buzz. */
export function speaksAnswers() {
  return window.localStorage.getItem(STORAGE_NAME) === 'yes'
}

export function rememberSpeaking(speaks: boolean) {
  window.localStorage.setItem(STORAGE_NAME, speaks ? 'yes' : 'no')
}
