import { memo, type ReactNode } from 'react'
import type { CardGolfView, GolfField } from '@/generated/messages'
import { CARD_GOLF_PALETTE as COLOURS, type GroundLetter } from '@/looks/cardGolfPalette'
import { useLook } from '@/looks/lookContext'
import { COLUMNS, COURSE_RATIO, ROWS } from '@/rounds/cardGolf/course'

/** So many pixels a field is wide and high. */
const SIZE = 8

type Mark = [x: number, y: number, width: number, height: number, tone: 'mark' | 'deep']

/** What grows or lies on a field, in its own pixels; the rough comes in two kinds. */
const MARKS: Record<GroundLetter, Mark[][]> = {
  F: [[]],
  G: [[]],
  R: [
    [
      [1, 2, 1, 1, 'mark'],
      [2, 3, 1, 1, 'mark'],
      [3, 2, 1, 1, 'mark'],
      [5, 5, 1, 1, 'mark'],
      [6, 4, 1, 1, 'mark'],
    ],
    [
      [1, 2, 1, 1, 'mark'],
      [2, 3, 1, 1, 'mark'],
      [3, 2, 1, 1, 'mark'],
      [5, 5, 1, 1, 'deep'],
      [6, 6, 1, 1, 'deep'],
    ],
  ],
  B: [
    [
      [1, 2, 2, 1, 'mark'],
      [5, 4, 2, 1, 'mark'],
      [2, 6, 2, 1, 'mark'],
      [6, 1, 1, 1, 'deep'],
    ],
  ],
}

const marksOf = (letter: GroundLetter, { column, row }: GolfField) =>
  MARKS[letter][(column * 3 + row) % MARKS[letter].length]

/** The ground of the whole hole with the tee and the flag, one square for each field. */
const CourseGround = memo(function CourseGround({
  rows,
  cup,
  tee,
}: Pick<CardGolfView, 'rows' | 'cup' | 'tee'>) {
  const soft = useLook() === 'animated'
  return (
    <svg
      viewBox={`0 0 ${COLUMNS * SIZE} ${ROWS * SIZE}`}
      shapeRendering={soft ? undefined : 'crispEdges'}
      aria-hidden="true"
      className="block h-full w-full in-data-[look=animated]:rounded-[0.8rem]"
    >
      {rows.map((letters, row) =>
        [...letters].map((letter, column) => {
          const ground = letter as GroundLetter
          const colours = COLOURS.ground[ground]
          return (
            <g key={`${column} ${row}`} transform={`translate(${column * SIZE} ${row * SIZE})`}>
              <rect
                width={SIZE}
                height={SIZE}
                fill={(column + row) % 2 === 0 ? colours.light : colours.dark}
              />
              {marksOf(ground, { column, row }).map(([x, y, width, height, tone]) => (
                <rect
                  key={`${x} ${y}`}
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  rx={soft ? 0.5 : undefined}
                  fill={colours[tone]}
                />
              ))}
            </g>
          )
        }),
      )}
      <g transform={`translate(${tee.column * SIZE} ${tee.row * SIZE})`} fill={COLOURS.tee}>
        <rect x={0.5} y={5} width={1} height={2} />
        <rect x={6.5} y={5} width={1} height={2} />
      </g>
      <g transform={`translate(${cup.column * SIZE} ${cup.row * SIZE})`}>
        <rect x={2} y={5} width={4} height={2} rx={soft ? 1 : undefined} fill={COLOURS.cup} />
        <Flag soft={soft} atTop={cup.row === 0} />
      </g>
    </svg>
  )
})

/** The pole reaches into the field above, or stays short in the first row. */
function Flag({ soft, atTop }: { soft: boolean; atTop: boolean }) {
  const top = atTop ? 0 : -5
  return (
    <>
      <rect x={4} y={top} width={1} height={6 - top} fill={COLOURS.pole} />
      {soft ? (
        <path d={`M5 ${top}q3 -0.6 6 2q-3 2.4 -6 2z`} fill={COLOURS.flag} />
      ) : (
        <path d={`M5 ${top}h5v1h1v2h-1v1h-5z`} fill={COLOURS.flag} />
      )}
    </>
  )
}

/** One hole from above. What lies on it is placed by its field, see `placeOf`. */
export function Course({
  view: { rows, cup, tee },
  children,
}: {
  view: Pick<CardGolfView, 'rows' | 'cup' | 'tee'>
  children?: ReactNode
}) {
  return (
    <div
      data-testid="golf-course"
      className="@container relative w-full border-3 border-(--ink) in-data-[look=animated]:rounded-2xl"
      style={{ aspectRatio: COURSE_RATIO }}
    >
      <CourseGround rows={rows} cup={cup} tee={tee} />
      {children}
    </div>
  )
}
