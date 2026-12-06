const PALETTE =
  'white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}'

// A colour written out instead of taken from the look: hex, a colour function with numbers, a
// palette class of Tailwind, or white and black as words in a class or as a value in a stylesheet.
export const FIXED_COLOUR = new RegExp(
  `#[0-9a-f]{3,8}\\b|(?<![a-z])(?:rgb|hsl|oklch)a?\\(\\s*\\d|-(?:${PALETTE})\\b|[,(_](?:${PALETTE})[,)_]|:\\s*(?:white|black)\\b`,
  'i',
)
