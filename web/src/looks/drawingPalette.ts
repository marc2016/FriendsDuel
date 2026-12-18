// The pen colours of the drawing pad and the colour of the paper. They are the same on every
// device, so a picture looks alike on the main screen and on every phone.

export const DRAWING_PALETTE = {
  paper: '#ffffff',
  pens: [
    { tool: '0', name: 'Schwarz', colour: '#1b1b1f' },
    { tool: '1', name: 'Rot', colour: '#e3342f' },
    { tool: '2', name: 'Blau', colour: '#1f5fd6' },
    { tool: '3', name: 'Grün', colour: '#2f9e44' },
    { tool: '4', name: 'Gelb', colour: '#f2c200' },
    { tool: '5', name: 'Braun', colour: '#8a5a2b' },
  ],
} as const
