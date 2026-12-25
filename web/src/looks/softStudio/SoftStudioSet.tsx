import { useId, type ReactNode } from 'react'
import { SOFA, WORLD } from '@/looks/studioRoom/studioRoom'

// The TV studio of Trickfilm: a warm room with arched windows to the sunny valley, a round wooden
// stage and a talk show corner with two plump sofas. It is as large as the studio of Pixel and has
// every sofa in the same place, so that camera, seats and ways are the same numbers in both looks.
// Everything is lit with gradients only; blurs would cost a television too much.

const HORIZON = 112
const FLOOR = WORLD.height - HORIZON

const PANELS = Array.from({ length: 21 }, (_, place) => place * 30 - 5)
const BULBS = Array.from({ length: 32 }, (_, place) => {
  const x = place * 20
  // The string hangs in bows of four bulbs between its hooks.
  const share = (place % 4) / 4
  return { x, y: 15 + 28 * share * (1 - share) }
})

type Paint = (name: string) => string

function Drawing({ children }: { children: (paint: Paint) => ReactNode }) {
  const id = useId().replaceAll(':', '')
  const of = (name: string) => `${id}-${name}`
  return (
    <svg
      className="soft-studio-layer"
      viewBox={`0 0 ${WORLD.width} ${WORLD.height}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <Colours of={of} />
      {children((name) => `url(#${of(name)})`)}
    </svg>
  )
}

function Fade({ id, stops }: { id: string; stops: [number, string, number?][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <Stops stops={stops} />
    </linearGradient>
  )
}

function Glow({ id, stops }: { id: string; stops: [number, string, number?][] }) {
  return (
    <radialGradient id={id}>
      <Stops stops={stops} />
    </radialGradient>
  )
}

function Stops({ stops }: { stops: [number, string, number?][] }) {
  return stops.map(([offset, colour, opacity]) => (
    <stop key={offset} offset={offset} stopColor={colour} stopOpacity={opacity} />
  ))
}

function Colours({ of }: { of: (name: string) => string }) {
  return (
    <defs>
      <Fade
        id={of('wall')}
        stops={[
          [0, '#3f2870'],
          [0.6, '#7c4290'],
          [1, '#b9607f'],
        ]}
      />
      <Fade
        id={of('panel')}
        stops={[
          [0, '#ffffff', 0.12],
          [1, '#ffffff', 0.03],
        ]}
      />
      <Fade
        id={of('floor')}
        stops={[
          [0, '#ffc98a'],
          [0.35, '#e0905a'],
          [1, '#8a4640'],
        ]}
      />
      <Fade
        id={of('brass')}
        stops={[
          [0, '#fff2cf'],
          [0.5, '#ffcf6b'],
          [1, '#c98a35'],
        ]}
      />
      <Fade
        id={of('sky')}
        stops={[
          [0, '#2d58b4'],
          [0.55, '#8db6ea'],
          [1, '#ffd09a'],
        ]}
      />
      <Fade
        id={of('far')}
        stops={[
          [0, '#b59ad8'],
          [1, '#7d74c4'],
        ]}
      />
      <Fade
        id={of('near')}
        stops={[
          [0, '#9fd36a'],
          [1, '#2f7a4a'],
        ]}
      />
      <Fade
        id={of('red')}
        stops={[
          [0, '#ff9a9c'],
          [0.35, '#f0525e'],
          [1, '#a82540'],
        ]}
      />
      <Fade
        id={of('blue')}
        stops={[
          [0, '#a4dbff'],
          [0.35, '#3f9bf0'],
          [1, '#1c549e'],
        ]}
      />
      <Fade
        id={of('curtain')}
        stops={[
          [0, '#6b4fc4'],
          [1, '#3a2470'],
        ]}
      />
      <Fade
        id={of('crowd')}
        stops={[
          [0, '#2a1640', 0],
          [1, '#2a1640', 1],
        ]}
      />
      <Glow
        id={of('sun')}
        stops={[
          [0, '#fffbe8'],
          [0.25, '#fff0b8'],
          [1, '#ffc07a', 0],
        ]}
      />
      <Glow
        id={of('halo')}
        stops={[
          [0, '#ffe9a8', 0.7],
          [1, '#ffd070', 0],
        ]}
      />
      <Glow
        id={of('pool')}
        stops={[
          [0, '#fff0c8', 0.8],
          [1, '#ffd08a', 0],
        ]}
      />
      <Glow
        id={of('shade')}
        stops={[
          [0, '#3a1430', 0.55],
          [0.6, '#3a1430', 0.3],
          [1, '#3a1430', 0],
        ]}
      />
      <radialGradient id={of('ball')} cx="0.35" cy="0.25" r="0.8">
        <Stops
          stops={[
            [0, '#ffffff', 0.45],
            [0.5, '#ffffff', 0],
            [1, '#0a0832', 0.35],
          ]}
        />
      </radialGradient>
    </defs>
  )
}

/** The room behind everyone: wall, windows, stage, rug and the backs of the sofas. */
export function StudioRoomBack() {
  return (
    <Drawing>
      {(paint) => (
        <>
          <rect width={WORLD.width} height={HORIZON + 2} fill={paint('wall')} />
          {PANELS.map((x) => (
            <rect
              key={x}
              x={x + 1}
              y={-10}
              width={28}
              height={HORIZON + 4}
              rx={10}
              fill={paint('panel')}
            />
          ))}
          <ArchedWindow x={68} y={28} width={164} height={72} paint={paint} />
          <ArchedWindow x={326} y={34} width={62} height={66} paint={paint} />
          <ArchedWindow x={532} y={34} width={62} height={66} paint={paint} />
          <Curtain x={284} paint={paint} />
          <FairyLights paint={paint} />

          <rect y={HORIZON} width={WORLD.width} height={FLOOR} fill={paint('floor')} />
          <rect y={HORIZON - 3} width={WORLD.width} height={4} rx={2} fill="#fff0cf" />

          <ellipse cx={460} cy={133} rx={140} ry={22} fill={paint('shade')} />
          <ellipse cx={460} cy={130} rx={129} ry={18} fill="#c98a35" />
          <ellipse cx={460} cy={127.5} rx={129} ry={18} fill="#ffd694" />
          <ellipse cx={460} cy={127.5} rx={104} ry={13.5} fill={paint('pool')} />

          <ellipse cx={150} cy={127.5} rx={122} ry={17} fill="#6a4fc0" />
          <ellipse cx={150} cy={126} rx={122} ry={17} fill="#8f74e6" />
          <ellipse
            cx={150}
            cy={126}
            rx={112}
            ry={14}
            fill="none"
            stroke="#ffe3a0"
            strokeWidth={1.1}
            strokeDasharray="0.3 4"
            strokeLinecap="round"
          />

          <Plant x={28} paint={paint} />
          <Plant x={272} paint={paint} />
          <Plant x={312} paint={paint} />
          <Plant x={606} paint={paint} />
          <SofaBack side="red" paint={paint} />
          <SofaBack side="blue" paint={paint} />
        </>
      )}
    </Drawing>
  )
}

/** Seats and arms of the sofas, in front of the guests who sit there. */
export function StudioSofaFronts() {
  return (
    <Drawing>
      {(paint) => (
        <>
          <SofaFront side="red" paint={paint} />
          <SofaFront side="blue" paint={paint} />
        </>
      )}
    </Drawing>
  )
}

const CROWD = Array.from({ length: 40 }, (_, place) => ({
  x: 8 + place * 15.6 + (place % 2) * 1.2,
  y: 149 + ((place * 37) % 5),
  shirt: ['#7b62d8', '#3fa58c', '#e0785a', '#4f7fdc', '#c85a94'][place % 5],
  hair: ['#3a2230', '#8a5030', '#f0c060', '#5a3040', '#b8b0c8'][(place * 3) % 5],
  skin: ['#ffd2ae', '#d99a70', '#a86a48'][place % 3],
}))

/** The audience from behind; it bobs and claps while `data-applause` stands on the studio. */
export function StudioAudience() {
  return (
    <Drawing>
      {(paint) => (
        <>
          {CROWD.map(({ x, y, shirt, hair, skin }, place) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <g className="soft-studio-fan" data-beat={place % 3}>
                <g className="soft-studio-hands" fill={skin}>
                  <circle cx={-2} cy={-8.5} r={2.1} />
                  <circle cx={2} cy={-8.5} r={2.1} />
                </g>
                {[shirt, paint('ball')].map((fill) => (
                  <path key={fill} d="M-7.6 32V13Q-7.6 5 0 5T7.6 13V32Z" fill={fill} />
                ))}
                <ellipse cx={-5.3} cy={0.8} rx={1} ry={1.5} fill={skin} />
                <ellipse cx={5.3} cy={0.8} rx={1} ry={1.5} fill={skin} />
                {[hair, paint('ball')].map((fill) => (
                  <circle key={fill} r={5.4} fill={fill} />
                ))}
              </g>
            </g>
          ))}
          <rect y={152} width={WORLD.width} height={28} fill={paint('crowd')} />
        </>
      )}
    </Drawing>
  )
}

type Painted = { paint: Paint }

function ArchedWindow({
  x,
  y,
  width,
  height,
  paint,
}: Painted & { x: number; y: number; width: number; height: number }) {
  const id = useId().replaceAll(':', '')
  const r = Math.min(width / 2, 30)
  const arch = `M${x} ${y + height}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + width - r}Q${x + width} ${y} ${x + width} ${y + r}V${y + height}Z`
  const bottom = y + height
  return (
    <>
      <clipPath id={id}>
        <path d={arch} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={width} height={height} fill={paint('sky')} />
        <circle cx={x + width * 0.7} cy={y + height * 0.7} r={height * 0.55} fill={paint('sun')} />
        <Cloud x={x + width * 0.28} y={y + height * 0.34} />
        {width > 100 && <Cloud x={x + width * 0.8} y={y + height * 0.24} />}
        <path
          d={`M${x} ${bottom - 17}q${width * 0.25} -10 ${width * 0.5} -2t${width * 0.5} -3V${bottom}H${x}Z`}
          fill={paint('far')}
        />
        <path
          d={`M${x} ${bottom - 8}q${width * 0.25} -8 ${width * 0.5} 0t${width * 0.5} -3V${bottom}H${x}Z`}
          fill={paint('near')}
        />
        <path d={`M${x + width / 2} ${y}V${bottom}`} stroke={paint('brass')} strokeWidth={1.6} />
        <rect x={x + width / 2 - 0.8} y={y} width={1.6} height={height} fill="#ffcf6b" />
      </g>
      <path d={arch} fill="none" stroke={paint('brass')} strokeWidth={3} strokeLinejoin="round" />
      <rect x={x - 4} y={bottom - 1} width={width + 8} height={4} rx={2} fill={paint('brass')} />
    </>
  )
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#fff6ee" opacity={0.92}>
      <ellipse cy={2} rx={11} ry={3.2} />
      <circle cx={-4.5} r={4} />
      <circle cx={2.5} cy={-1.8} r={5.2} />
    </g>
  )
}

function Curtain({ x, paint }: Painted & { x: number }) {
  return [0, 7, 14, 21].map((fold) => (
    <rect
      key={fold}
      x={x + fold}
      y={-6}
      width={8}
      height={HORIZON + 4}
      rx={4}
      fill={paint('curtain')}
      stroke="#2a1650"
      strokeOpacity={0.35}
      strokeWidth={0.6}
    />
  ))
}

function FairyLights({ paint }: Painted) {
  return (
    <>
      <polyline
        points={BULBS.map(({ x, y }) => `${x},${y}`).join(' ')}
        fill="none"
        stroke="#2a1650"
        strokeOpacity={0.6}
        strokeWidth={0.7}
      />
      {BULBS.map(({ x, y }) => (
        <g key={x} transform={`translate(${x} ${y + 1.6})`}>
          <circle r={6} fill={paint('halo')} />
          <circle r={1.7} fill="#fff3c4" />
        </g>
      ))}
    </>
  )
}

function Plant({ x, paint }: Painted & { x: number }) {
  return (
    <g transform={`translate(${x} ${HORIZON + 6})`}>
      <ellipse cy={0.5} rx={10} ry={2.4} fill={paint('shade')} />
      <ellipse cx={-5} cy={-17} rx={3.4} ry={9.5} transform="rotate(-32 -5 -17)" fill="#4aa85a" />
      <ellipse cx={5.5} cy={-17} rx={3.4} ry={9.5} transform="rotate(32 5.5 -17)" fill="#3d9450" />
      <ellipse cy={-21} rx={3.8} ry={11} fill="#6cc764" />
      <path d="M-6.5 -10H6.5L5 0Q0 1.6 -5 0Z" fill="#fff0d8" />
      <rect x={-7.4} y={-12} width={14.8} height={3.2} rx={1.6} fill={paint('brass')} />
    </g>
  )
}

type Side = 'red' | 'blue'

function SofaBack({ side, paint }: Painted & { side: Side }) {
  const { left, width } = SOFA[side]
  return (
    <>
      <ellipse cx={left + width / 2} cy={112} rx={width * 0.6} ry={6} fill={paint('shade')} />
      <rect x={left} y={74} width={width} height={34} rx={11} fill={paint(side)} />
      <rect
        x={left + 7}
        y={76}
        width={width - 14}
        height={2.4}
        rx={1.2}
        fill="#ffffff"
        opacity={0.35}
      />
      {[1, 2].map((third) => (
        <path
          key={third}
          d={`M${left + (width * third) / 3} 79V100`}
          stroke="#0a0832"
          strokeOpacity={0.18}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      ))}
    </>
  )
}

function SofaFront({ side, paint }: Painted & { side: Side }) {
  const { left, width } = SOFA[side]
  return (
    <>
      {[left + 1, left + width - 5].map((x) => (
        <rect key={x} x={x} y={111} width={4} height={5} rx={1.5} fill={paint('brass')} />
      ))}
      <rect x={left - 2} y={97} width={width + 4} height={16} rx={6} fill={paint(side)} />
      <rect
        x={left + 6}
        y={98.4}
        width={width - 12}
        height={1.8}
        rx={0.9}
        fill="#ffffff"
        opacity={0.4}
      />
      {[left - 9, left + width - 4].map((x) => (
        <rect key={x} x={x} y={86} width={13} height={28} rx={6.5} fill={paint(side)} />
      ))}
    </>
  )
}
