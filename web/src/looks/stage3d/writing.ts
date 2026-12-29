import { useEffect } from 'react'
import { canvasBox, onStage3d, sendToStage3d } from '@/looks/stage3d/engine'
import { partOf } from '@/looks/stage3d/layout'
import type { Place } from '@/looks/stage3d/stageState'

/**
 * The words around a playing field: headline, points, results. The page keeps them for screen
 * readers and lays them out for every screen, but unseen; Godot draws them at the same places
 * (stage3d/games/field/field_writing.gd). A view marks what Godot has to draw:
 *
 * - `data-stage-text` a line or paragraph in one colour
 * - `data-stage-panel` a plate in the background colour of the element
 * - `data-stage-figure="nickname"` the figure of a player
 */

const LOOK_MILLIS = 100

export type WritingPart =
  | {
      kind: 'text'
      place: Place
      text: string
      colour: string
      /** The height of the letters as a part of the place. */
      size: number
      lines: number
    }
  | { kind: 'panel'; place: Place; colour: string; round: number }
  | { kind: 'figure'; place: Place; nickname: string }

const colours = new Map<string, string>()

/** Any colour of a style sheet in the way that Godot reads it, with its opacity. */
export function hexOf(colour: string) {
  const known = colours.get(colour)
  if (known) return known
  const point = document.createElement('canvas')
  point.width = point.height = 1
  const context = point.getContext('2d', { willReadFrequently: true })
  if (!context) return '#ffffffff'
  context.fillStyle = colour
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data
  const hex = `#${[red, green, blue, alpha].map((part) => part.toString(16).padStart(2, '0')).join('')}`
  colours.set(colour, hex)
  return hex
}

function boxOfText(element: Element) {
  const range = document.createRange()
  range.selectNodeContents(element)
  const box = range.getBoundingClientRect()
  const own = element.getBoundingClientRect()
  // A long word that is cut off with dots ends at its element.
  const left = Math.max(box.left, own.left)
  return new DOMRect(left, box.top, Math.min(box.right, own.right) - left, box.height)
}

export function writingIn(wall: Element, canvas: DOMRect): WritingPart[] {
  const marked = wall.querySelectorAll<HTMLElement>(
    '[data-stage-text], [data-stage-panel], [data-stage-figure]',
  )
  return [...marked].flatMap((element) => {
    const parts: WritingPart[] = []
    const { stagePanel, stageText, stageFigure } = element.dataset
    const own = element.getBoundingClientRect()
    if (!own.width || !own.height) return []
    const style = getComputedStyle(element)
    if (stagePanel !== undefined) {
      const round = parseFloat(style.borderTopLeftRadius) || 0
      const share = style.borderTopLeftRadius.endsWith('%')
        ? round / 100
        : round / Math.min(own.width, own.height)
      parts.push({
        kind: 'panel',
        place: partOf(own, canvas),
        colour: hexOf(style.backgroundColor),
        round: Math.min(0.5, Math.round(share * 100) / 100),
      })
    }
    const text = element.textContent?.replace(/\s+/g, ' ').trim()
    if (stageText !== undefined && text) {
      const box = boxOfText(element)
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
      if (box.width && box.height) {
        parts.push({
          kind: 'text',
          place: partOf(box, canvas),
          text,
          colour: hexOf(style.color),
          size: Math.min(1, parseFloat(style.fontSize) / box.height),
          lines: Math.max(1, Math.round(box.height / lineHeight)),
        })
      }
    }
    if (stageFigure) {
      parts.push({ kind: 'figure', place: partOf(own, canvas), nickname: stageFigure })
    }
    return parts
  })
}

/** Keeps Godot up to date with the marked words on the wall. */
export function useWritingIn3d(drawn: boolean) {
  useEffect(() => {
    if (!drawn) return
    let sent = '[]'
    const look = () => {
      const canvas = canvasBox()
      const wall = document.querySelector("[data-stage-part='wall']")
      if (!canvas?.width || !wall) return
      const parts = writingIn(wall, canvas)
      const now = JSON.stringify(parts)
      if (now === sent) return
      sent = now
      sendToStage3d({ type: 'writing', parts })
    }
    const stopAnswering = onStage3d('fieldWanted', () => {
      sent = '[]'
      look()
    })
    look()
    const looking = setInterval(look, LOOK_MILLIS)
    return () => {
      stopAnswering()
      clearInterval(looking)
    }
  }, [drawn])
}
