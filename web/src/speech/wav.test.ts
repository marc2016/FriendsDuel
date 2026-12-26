import { wavOf } from './wav'

it('writes a WAV file with one channel of 16-bit samples at 16 kHz', () => {
  const file = wavOf(new Float32Array([0, 1, -1, 2]))
  const view = new DataView(file)
  const text = (offset: number, length: number) =>
    String.fromCharCode(...new Uint8Array(file, offset, length))

  expect(file.byteLength).toBe(52)
  expect(text(0, 4)).toBe('RIFF')
  expect(text(8, 8)).toBe('WAVEfmt ')
  expect(view.getUint32(24, true)).toBe(16_000)
  expect(view.getUint32(40, true)).toBe(8)
  expect([0, 1, 2, 3].map((index) => view.getInt16(44 + index * 2, true))).toEqual([
    0, 32767, -32767, 32767,
  ])
})
