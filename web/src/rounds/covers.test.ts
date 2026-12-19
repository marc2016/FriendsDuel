// Rules for the cover motifs under rounds/<id>/cover/, see docs/rundentypen.md.
const MOTIFS = import.meta.glob<string>('./*/cover/*', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const VIEW_BOXES: Record<string, string> = {
  'portrait.svg': '0 0 600 800',
  'wide.svg': '0 0 1600 900',
}

function problemsOf(file: string, source: string): string[] {
  const name = file.split('/').at(-1) ?? ''
  const problems: string[] = []
  const viewBox = VIEW_BOXES[name]
  if (viewBox === undefined) return [`${file}: nur portrait.svg und wide.svg sind erlaubt`]
  if (!source.includes(`viewBox="${viewBox}"`))
    problems.push(`${file}: viewBox muss ${viewBox} sein`)
  for (const element of ['text', 'image', 'script', 'foreignObject']) {
    if (new RegExp(`<${element}[\\s>/]`, 'i').test(source)) {
      problems.push(`${file}: <${element}> ist nicht erlaubt`)
    }
  }
  for (const [, target] of source.matchAll(/href\s*=\s*"([^"]*)"/g)) {
    if (!target.startsWith('#')) problems.push(`${file}: Verweis auf ${target} ist nicht erlaubt`)
  }
  if (/url\((?!#)/.test(source)) problems.push(`${file}: url() außerhalb der Datei`)
  if (new TextEncoder().encode(source).length > 40 * 1024) {
    problems.push(`${file}: größer als 40 KB`)
  }
  return problems
}

describe('cover motifs', () => {
  it('follow the rules of the template', () => {
    const problems = Object.entries(MOTIFS).flatMap(([file, source]) => problemsOf(file, source))

    expect(Object.keys(MOTIFS).length).toBeGreaterThan(0)
    expect(problems).toEqual([])
  })

  it('come as portrait and wide for every game', () => {
    const folders = new Set(Object.keys(MOTIFS).map((file) => file.split('/')[1]))

    const missing = [...folders].flatMap((folder) =>
      Object.keys(VIEW_BOXES)
        .filter((form) => MOTIFS[`./${folder}/cover/${form}`] === undefined)
        .map((form) => `${folder}: ${form} fehlt`),
    )
    expect(missing).toEqual([])
  })

  it('catches a motif that letters text, loads a picture or is too large', () => {
    expect(
      problemsOf('./x/cover/portrait.svg', '<svg viewBox="0 0 600 800"><text>A</text></svg>'),
    ).toHaveLength(1)
    expect(
      problemsOf(
        './x/cover/wide.svg',
        '<svg viewBox="0 0 1600 900"><image href="http://a"/></svg>',
      ),
    ).toHaveLength(2)
    expect(
      problemsOf('./x/cover/wide.svg', `<svg viewBox="0 0 1600 900">${'x'.repeat(41000)}</svg>`),
    ).toEqual(['./x/cover/wide.svg: größer als 40 KB'])
    expect(problemsOf('./x/cover/portrait.svg', '<svg viewBox="0 0 1 1"></svg>')).toEqual([
      './x/cover/portrait.svg: viewBox muss 0 0 600 800 sein',
    ])
  })
})
