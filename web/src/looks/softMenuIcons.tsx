import type { ReactNode } from 'react'
import type { PixelIconName } from '@/components/settings/PixelIcon'

// The icons of the settings in Trickfilm: thick, round strokes in the colour of the text.
const lines = (d: string) => (
  <path
    d={d}
    fill="none"
    stroke="currentColor"
    strokeWidth={2.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
)

export const SOFT_MENU_ICONS: Record<PixelIconName, ReactNode> = {
  crown: (
    <path
      d="M4.5 18.5L3 8l5 3.8L12 5l4 6.8L21 8l-1.5 10.5z"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
    />
  ),
  flag: lines('M5 21V4h13l-3 4.5 3 4.5H5'),
  menu: lines('M4 6h16M4 12h16M4 18h16'),
  eye: (
    <>
      {lines('M2.5 12C6 5.5 18 5.5 21.5 12 18 18.5 6 18.5 2.5 12z')}
      <circle cx={12} cy={12} r={2.8} />
    </>
  ),
  expand: lines('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'),
  leave: lines('M13 4H5v16h8M10 12h11M17 8l4 4-4 4'),
  shrink: lines('M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5'),
  room: lines('M3 11.5L12 4l9 7.5M5.5 10v10h13V10M10 20v-5.5h4V20'),
  playlist: (
    <>
      {lines('M3 5h10M3 11h9M3 17h5M17.5 17V5l4 3.5')}
      <circle cx={14.8} cy={17.5} r={3.4} />
    </>
  ),
  games: (
    <path
      fillRule="evenodd"
      d="M7.5 6h9A5.5 5.5 0 0122 11.5l.5 5a3 3 0 01-5.4 2L15 16H9l-2.1 2.5a3 3 0 01-5.4-2l.5-5A5.5 5.5 0 017.5 6zm-.7 2.8v1.5H5.3v2h1.5v1.5h2v-1.5h1.5v-2H8.8V8.8zM16.5 9a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6zm-2 3a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z"
    />
  ),
  players: (
    <>
      <circle cx={8.5} cy={7.5} r={4} />
      <circle cx={17} cy={8.5} r={3.2} />
      <path d="M1.5 20q0-7 7-7t7 7q0 1-1 1h-12q-1 0-1-1zM16.5 21q1.5 0 1-3t-2-4.5q7-1.5 7.5 5.5 0 2-1.5 2z" />
    </>
  ),
  points: (
    <path
      d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
    />
  ),
  content: lines('M6 3h8l5 5v11q0 2-2 2H6q-2 0-2-2V5q0-2 2-2zM8 12h7M8 16.5h5'),
  clock: (
    <>
      <circle cx={12} cy={12} r={9} fill="none" stroke="currentColor" strokeWidth={2.8} />
      {lines('M12 7.5V12l3.5 2')}
    </>
  ),
  rules: lines(
    'M6 3.5h12q2.5 0 2.5 2.5v12q0 2.5-2.5 2.5H6Q3.5 20.5 3.5 18V6Q3.5 3.5 6 3.5zM8 12.3l3 3 5.5-6.5',
  ),
}
