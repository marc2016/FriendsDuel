export type Send = (control: string, input: { text: string; choice?: number }) => void

export type ProblemAt = (control: string) => string | undefined

export const fieldControl = (category: number) => `field-${category}`

export const cellControl = (number: number) => `cell-${number}`
