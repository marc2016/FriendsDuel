export const SAMPLE_RATE = 16_000

const HEADER = 44

/** A WAV file with one channel of 16-bit samples at SAMPLE_RATE, which every service reads. */
export function wavOf(samples: Float32Array): ArrayBuffer {
  const file = new ArrayBuffer(HEADER + samples.length * 2)
  const view = new DataView(file)
  const mark = (offset: number, text: string) =>
    [...text].forEach((letter, index) => view.setUint8(offset + index, letter.charCodeAt(0)))
  mark(0, 'RIFF')
  view.setUint32(4, file.byteLength - 8, true)
  mark(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  mark(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, index) => {
    const limited = Math.max(-1, Math.min(1, sample))
    view.setInt16(HEADER + index * 2, Math.round(limited * 0x7fff), true)
  })
  return file
}
