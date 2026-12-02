type Centre = { left: string; top: string }

const MIDDLE_OF_THE_SCREEN: Centre = { left: '50%', top: '50%' }

// A buzz usually ends the round, so the page with the buzzer is gone before the buzz is reported.
let centreOfTheLastBuzzer: Centre | undefined

export function rememberCentreOfBuzzer(buzzer: Element) {
  const { left, top, width, height } = buzzer.getBoundingClientRect()
  centreOfTheLastBuzzer = { left: `${left + width / 2}px`, top: `${top + height / 2}px` }
}

export function centreOfTheLastBuzzerShown() {
  return centreOfTheLastBuzzer ?? MIDDLE_OF_THE_SCREEN
}
