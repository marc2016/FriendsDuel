// The colours of the night in the museum that are not part of a drawing.

export const MUSEUM_PALETTE = {
  dark: '#05030c',
  textEdge: '#0b0716',
  nameOfRed: '#ff8a96',
  nameOfBlue: '#8accff',
  alarm: '#ff3b4f',
  hanging: '#ffd23f',
  lit: '#ff3b4f',
  barEmpty: '#241b45',
  exit: '#3fffb0',
  /** An exhibit in the dark is the same drawing in this tone. */
  exhibitInTheDark: '#4a4470',
  planFloor: '#241b45',
  planWall: '#8a80b0',
  planPicture: '#ffd23f',
  planGone: '#5a5070',
  planSneaker: '#3fdc7a',
  planGuard: '#ffffff',
  planCamera: '#8accff',
} as const

/** Red, green, blue and opacity, for the cells of the light. */
export type Shade = readonly [number, number, number, number]

/** What lies over the floor: the night, the picture of a camera and the light of a torch. */
export type Shades = { night: Shade; camera: Shade; torch: Shade }

/** For the watching team and the TV: outside of the light there is hardly anything to see. */
export const WATCHING: Shades = {
  night: [8, 4, 26, 178],
  camera: [120, 255, 200, 34],
  torch: [255, 236, 150, 46],
}

/** For the sneakers, who find their way in the dark and see in red where a camera looks. */
export const SNEAKING: Shades = {
  night: [8, 4, 26, 112],
  camera: [255, 60, 80, 88],
  torch: [255, 236, 150, 70],
}
