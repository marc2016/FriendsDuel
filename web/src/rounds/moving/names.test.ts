import { liftedNames } from './names'

const name = (x: number, y: number) => ({ x, y, width: 40, height: 14 })

test('names with room between them stay where they are', () => {
  expect(liftedNames([name(0, 100), name(50, 100), name(0, 80)])).toEqual([0, 0, 0])
})

test('of two names at one place the one behind goes above the one in front', () => {
  expect(liftedNames([name(0, 96), name(10, 100)])).toEqual([10, 0])
})

test('many names at one place make a pile without covering each other', () => {
  expect(liftedNames([name(0, 100), name(5, 100), name(9, 100)])).toEqual([0, 14, 28])
})
