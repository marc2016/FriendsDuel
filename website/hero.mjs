// The picture at the top of the website: the red carpet of the app with four guests and the limousine,
// taken from the drawing code of the app, as one SVG with its own small animations.
const COLOURS = { 'var(--team-red)': '#ff3b4f', 'var(--team-blue)': '#2fa8ff' }

const GUESTS = [
  { x: 146, team: 'RED', mood: 'happy', build: 'MEDIUM', skin: 'LIGHT', hair: 'CROWN', hairColour: 'BROWN', top: 'STRIPES', topColour: 'ROSE', extras: ['BEARD'] },
  { x: 182, team: 'RED', mood: 'idle', build: 'SLIM', skin: 'BEIGE', hair: 'AFRO', hairColour: 'PINK', top: 'DUNGAREES', topColour: 'GOLD', extras: ['GLASSES'] },
  { x: 232, team: 'BLUE', mood: 'idle', build: 'MEDIUM', skin: 'DEEP', hair: 'CAP', hairColour: 'BLUE', top: 'HOODIE', topColour: 'SKY', extras: [] },
  { x: 268, team: 'BLUE', mood: 'happy', build: 'STURDY', skin: 'MINT', hair: 'TOP_HAT', hairColour: 'GREEN', top: 'JACKET', topColour: 'PURPLE', extras: ['SUNGLASSES'] },
]

const STYLE = `
.limo{animation:drive 1.8s cubic-bezier(.1,.7,.3,1) both}
.guest{animation:bob 1.2s step-end infinite}
.flash{opacity:0;animation:flash 7s step-end infinite}
@keyframes drive{from{transform:translateX(-170px)}}
@keyframes bob{50%{transform:translateY(-1px)}}
@keyframes flash{0%{opacity:1}2%{opacity:0}}
@media (prefers-reduced-motion:reduce){.limo,.guest,.flash{animation:none}}`

/** `load` imports a module of web/src, `render` and `parse` turn a React element into a document. */
export async function heroPicture({ load, render, parse }) {
  const { RedCarpetScene } = await load('/src/looks/redCarpet/RedCarpetScene.tsx')
  const { pixelFigure } = await load('/src/avatar/pixel/pixelFigure.ts')
  const { cellsOf, pathOfCells } = await load('/src/components/pixelFont.ts')

  const { x: _x, team, mood: _mood, ...avatar } = GUESTS[0]
  const arrivals = [{ nickname: '', avatar, team, teamName: '' }]
  const sceneAt = (at) =>
    parse(
      render(RedCarpetScene, {
        moment: { part: 'arrival', index: 0, at },
        elapsed: 0,
        arrivals,
        flashesLightTheScreen: false,
      }),
    ).querySelector('svg')

  // Before the limousine comes, the street is empty; a second later it stands at the carpet.
  const street = sceneAt(0)
  street.querySelector('[data-testid="lower-third"]').remove()
  // The words of the page stand in the left of the sky: no stars there, and the moon moves aside.
  for (const star of street.querySelectorAll('rect[fill="#e9e4ff"], rect[fill="#3a2a66"]')) {
    if (star.getAttribute('x') < 215 && star.getAttribute('y') > 5) star.remove()
  }
  street.querySelector('rect[fill="#f6e7b0"]').parentNode.setAttribute('transform', 'translate(176 4)')
  const limousine = sceneAt(1_099).querySelector('[data-testid="limousine"]')

  // A picture knows no web font: the marquee gets its letters as pixels.
  const marquee = street.querySelector('text')
  const { cells, width } = cellsOf(marquee.textContent)
  const left = Math.round(Number(marquee.getAttribute('x')) - width / 2)
  marquee.outerHTML = `<path fill="${marquee.getAttribute('fill')}" transform="translate(${left} 95)" d="${pathOfCells(cells, 1)}"/>`

  const guests = GUESTS.map(({ x, team, mood, ...avatar }, index) => {
    const rects = pixelFigure(avatar, mood, team)
      .flatMap(({ runs }) => runs)
      .map(
        ({ x, y, width, height, fill }) =>
          `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`,
      )
    return `<g transform="translate(${x} 134)"><g class="guest" style="animation-delay:-${index * 0.35}s">${rects.join('')}</g></g>`
  })
  const flashes = [140, 186, 232, 290].map(
    (x, index) =>
      `<path class="flash" style="animation-delay:${1 + ((index * 3) % 7)}s" fill="#fff" d="M${x + 7} 133h1v9h-1zM${x + 3} 137h9v1h-9zM${x + 5} 136h5v3h-5z"/>`,
  )

  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 225" width="1600" height="900" shape-rendering="crispEdges">` +
    `<style>${STYLE}</style>${street.innerHTML}${flashes.join('')}${guests.join('')}` +
    `<g transform="translate(-62 0)"><g class="limo">${limousine.innerHTML}</g></g></svg>`
  return Object.entries(COLOURS)
    .reduce((text, [name, value]) => text.replaceAll(name, value), markup)
    .replace(/ data-testid="[^"]*"/g, '')
}
