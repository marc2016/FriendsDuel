// Builds the product website into website/dist. Usage, after `npm ci` in web/: node website/build.mjs
// Covers, logo, font and the picture at the top come from web/, so the website always looks like
// the app. BASE_URL is the public address, for the preview picture of shared links.
import { cpSync, mkdirSync, readFileSync, readdirSync, existsSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PLAY_URL } from './config.mjs'
import { GAMES } from './games.mjs'
import { heroPicture } from './hero.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const WEB = join(HERE, '../web')
const DIST = join(HERE, 'dist')
const BASE_URL = (process.env.BASE_URL || 'https://marc2016.github.io/FriendsDuel').replace(/\/$/, '')

const ROUNDS = join(WEB, 'src/rounds')
const missing = readdirSync(ROUNDS).filter(
  (id) =>
    id !== 'testRound' &&
    existsSync(join(ROUNDS, id, 'cover')) &&
    !GAMES.some((game) => game.id === id),
)
if (missing.length > 0) {
  console.error(`Missing in website/games.mjs: ${missing.join(', ')}`)
  process.exit(1)
}

const fromWeb = createRequire(join(WEB, 'package.json'))
const { createServer } = await import(pathToFileURL(join(WEB, 'node_modules/vite/dist/node/index.js')))
const { createElement } = fromWeb('react')
const { renderToStaticMarkup } = fromWeb('react-dom/server')
const { JSDOM } = fromWeb('jsdom')

const escape = (text) =>
  text.replace(/[&<>"]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[sign])

rmSync(DIST, { recursive: true, force: true })
mkdirSync(join(DIST, 'covers'), { recursive: true })
cpSync(join(HERE, 'assets'), join(DIST, 'assets'), { recursive: true })
cpSync(join(HERE, 'style.css'), join(DIST, 'style.css'))
cpSync(join(WEB, 'public/favicon.svg'), join(DIST, 'logo.svg'))
const font = join(WEB, 'node_modules/@fontsource/vt323')
cpSync(join(font, 'files/vt323-latin-400-normal.woff2'), join(DIST, 'vt323.woff2'))
cpSync(join(font, 'LICENSE'), join(DIST, 'vt323-license.txt'))

const vite = await createServer({
  root: WEB,
  configFile: join(WEB, 'vite.config.ts'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const load = (path) => vite.ssrLoadModule(path)
  const render = (component, props) => renderToStaticMarkup(createElement(component, props))
  const parse = (markup) => new JSDOM(markup).window.document
  writeFileSync(join(DIST, 'hero.svg'), await heroPicture({ load, render, parse }))

  // The cover takes its colours from the variables of the look; a picture needs them written out.
  const { GameCover } = await load('/src/components/GameCover.tsx')
  const css = readFileSync(join(WEB, 'src/index.css'), 'utf8')
  for (const { id, name } of GAMES) {
    const cover = render(GameCover, { roundType: id, name, form: 'card', decorative: true })
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" ')
      .replace(/var\((--cover-[a-z-]+)\)/g, (_, variable) => {
        const value = css.match(new RegExp(`${variable}: (#[0-9a-f]+);`))
        if (!value) throw new Error(`${variable} is not in web/src/index.css`)
        return value[1]
      })
    writeFileSync(join(DIST, 'covers', `${id}.svg`), cover)
  }
} finally {
  await vite.close()
}

const games = GAMES.map(
  ({ id, name, line, note }) => `
        <li>
          <h3><img src="covers/${id}.svg" width="600" height="800" alt="${escape(name)}" loading="lazy"></h3>
          <p>${escape(line)}</p>${note ? `\n          <p class="note">${escape(note)}</p>` : ''}
        </li>`,
).join('')
const play = PLAY_URL ? `<a class="button gold" href="${escape(PLAY_URL)}">Jetzt spielen</a>` : ''

const page = readFileSync(join(HERE, 'index.html'), 'utf8')
  .replace('<!-- games -->', () => games)
  .replaceAll('<!-- play -->', () => play)
  .replaceAll('{{games}}', String(GAMES.filter(({ note }) => !note).length))
  .replaceAll('{{extra}}', String(GAMES.filter(({ note }) => note).length))
  .replaceAll('{{base}}', BASE_URL)
writeFileSync(join(DIST, 'index.html'), page)
console.log(`Built ${DIST} with ${GAMES.length} games`)
