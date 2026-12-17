import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { FIXED_COLOUR } from '../src/test/fixedColour'

const LOOK_VARIABLES = [
  '--background',
  '--foreground',
  '--card',
  '--card-foreground',
  '--primary',
  '--primary-foreground',
  '--secondary',
  '--secondary-foreground',
  '--muted',
  '--muted-foreground',
  '--destructive',
  '--border',
  '--input',
  '--ring',
  '--ink',
  '--outline',
  '--gold',
  '--amber',
  '--team-red',
  '--team-red-soft',
  '--team-red-deep',
  '--team-red-on-deep',
  '--team-red-number',
  '--team-red-edge',
  '--team-red-edge-top',
  '--team-blue',
  '--team-blue-soft',
  '--team-blue-deep',
  '--team-blue-on-deep',
  '--team-blue-number',
  '--team-blue-edge',
  '--team-blue-edge-top',
  '--team-glow-share',
  '--team-panel-drop',
  '--font-display',
  '--font-sans',
  '--frame-width',
  '--frame-top',
  '--frame-right',
  '--frame-bottom',
  '--frame-left',
  '--frame-quiet-top',
  '--frame-quiet-side',
  '--frame-quiet-bottom',
  '--panel',
  '--panel-quiet',
  '--panel-shadow',
  '--drop-shadow',
  '--glow',
  '--glow-soft',
  '--gloss-light',
  '--gloss-light-soft',
  '--gloss-faint',
  '--gloss-shade',
  '--gloss-gold-rim',
  '--buzzer-rim',
  '--spotlight',
  '--winner-light',
  '--winner-light-soft',
  '--show-number',
  '--show-number-glow',
  '--show-number-stroke',
  '--sticker-tilt',
  '--figure-outline',
  '--figure-outline-width',
  '--figure-light',
  '--figure-shadow',
]

function lookVariablesOf(page: Page, look?: string | null) {
  return page.evaluate(
    ({ names, look }) => {
      const root = document.documentElement
      if (look) {
        root.dataset.look = look
      } else if (look === null) {
        delete root.dataset.look
      }
      const style = getComputedStyle(root)
      return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]))
    },
    { names: LOOK_VARIABLES, look },
  )
}

test('Pixel, the default look, fills the whole set of look variables, with or without the look named on the page', async ({
  page,
}) => {
  await page.goto('/')

  const withoutLook = await lookVariablesOf(page, null)
  const withPixel = await lookVariablesOf(page, 'pixel')

  for (const name of LOOK_VARIABLES) {
    expect(withoutLook[name], name).not.toBe('')
  }
  expect(withPixel).toEqual(withoutLook)
})

test('Primetime and Comic-Pop fill the whole set of look variables with values of their own', async ({
  page,
}) => {
  await page.goto('/')

  const withPixel = await lookVariablesOf(page, 'pixel')
  for (const look of ['primetime', 'comic-pop']) {
    const shown = await lookVariablesOf(page, look)
    for (const name of LOOK_VARIABLES) {
      expect(shown[name], `${look} ${name}`).not.toBe('')
    }
    for (const name of ['--background', '--font-display', '--frame-width']) {
      expect(shown[name], `${look} ${name}`).not.toBe(withPixel[name])
    }
  }
})

test('Comic-Pop fills the whole set of look variables with values of its own', async ({ page }) => {
  await page.goto('/')

  const withPrimetime = await lookVariablesOf(page, 'primetime')
  const withComicPop = await lookVariablesOf(page, 'comic-pop')

  for (const name of ['--background', '--foreground', '--font-display', '--frame-width']) {
    expect(withComicPop[name], name).not.toBe(withPrimetime[name])
  }
  const ownValues = LOOK_VARIABLES.filter((name) => withComicPop[name] !== withPrimetime[name])
  expect(ownValues.length).toBeGreaterThan(LOOK_VARIABLES.length / 2)
})

test('outside the variables of a look and the classes of its backdrop, the shadow tokens and every other rule take their colours from the look variables', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const looks = [...css.matchAll(/\[data-look='([\w-]+)'\]/g)].map(([, look]) => look)
  expect(looks).toContain('primetime')
  const ownedByALook = new RegExp(
    `[^{}]*(?:\\[data-look=|\\.(?:${looks.join('|')})-)[^{}]*\\{[^}]*\\}`,
    'g',
  )

  const lines = css.replace(ownedByALook, '').split('\n')
  expect(lines.filter((line) => /--shadow-/.test(line))).not.toHaveLength(0)
  expect(lines.filter((line) => FIXED_COLOUR.test(line))).toEqual([])
})

async function expectToShowPixel(page: Page) {
  const shown = await lookVariablesOf(page)
  expect(shown).toEqual(await lookVariablesOf(page, 'pixel'))
}

test('the start page shows Pixel', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Raum eröffnen' })).toBeVisible()

  await expectToShowPixel(page)
})

test('the site admin area shows Pixel', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.getByLabel('Geheimnis')).toBeVisible()

  await expectToShowPixel(page)
})
