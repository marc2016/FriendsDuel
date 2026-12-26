import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { text } from 'node:stream/consumers'

// A stand-in for TMDB in browser and Compose tests: a few known movies and their posters. Only the
// check of a key looks at it, and only the key of the test servers passes.

export const FAKE_TMDB_PORT = 8091

const ACCEPTED_KEY = 'fake-tmdb-key'

// Only poster round tests talk to a server that knows a TMDB key; the others keep a server
// without one, so that the round types offered to them stay as they were.
export const POSTER_SERVER_PORT = 8082
export const POSTER_APP_PORT = 5174

// Titles far enough apart that none counts as another, so all of them may appear in a help.
const TITLES = [
  ['Nebelhafen', 'Harbour of Fog'],
  ['Sternenstaub', 'Stardust Road'],
  ['Der lange Winter', 'The Long Winter'],
  ['Kaltes Feuer', 'Cold Fire'],
  ['Möwenflug', 'Flight of Gulls'],
]

export const FAKE_MOVIES = TITLES.map(([title, originalTitle], index) => ({
  id: 7001 + index,
  title,
  original_title: originalTitle,
  poster_path: `/poster-${index + 1}.jpg`,
}))

const WESTERN_GENRE = '37'

// The only western, so that a test choosing westerns knows which title is right.
export const FAKE_WESTERN = {
  id: 7101,
  title: 'Spiel mir das Lied vom Tod',
  original_title: "C'era una volta il West",
  poster_path: '/poster-1.jpg',
}

const POSTERS = new URL('./fake-tmdb/', import.meta.url)
const DEEZER_FILES = new URL('./fake-deezer/', import.meta.url)

// The same server stands in for Deezer under /deezer: every search finds the song it asks for,
// with a short melody as preview, so that the music quiz plays any song of the catalog.
export const FAKE_DEEZER_URL = `http://localhost:${FAKE_TMDB_PORT}/deezer`

// It also stands in for every provider of AI models under /ai and answers each question with OK.
export const FAKE_AI_URL = `http://localhost:${FAKE_TMDB_PORT}/ai`
export const ACCEPTED_AI_KEY = 'fake-ai-key'

const deezerTracks = new Map<number, { artist: string; title: string }>()

function deezerTrack(id: number) {
  const { artist, title } = deezerTracks.get(id)!
  return {
    id,
    readable: true,
    title,
    title_short: title,
    title_version: '',
    preview: `${FAKE_DEEZER_URL}/preview/${id}.mp3`,
    artist: { name: artist },
    album: { cover_medium: `${FAKE_DEEZER_URL}/cover/${id}.jpg` },
  }
}

function answerDeezer(response: ServerResponse, url: URL) {
  const path = url.pathname.slice('/deezer'.length)
  if (path === '/search') {
    const query = url.searchParams.get('q') ?? ''
    const artist = /artist:"([^"]*)"/.exec(query)?.[1]
    const title = /track:"([^"]*)"/.exec(query)?.[1]
    if (artist === undefined || title === undefined) {
      answerJson(response, { data: [], total: 0 })
      return
    }
    const id = 9_000_000 + deezerTracks.size
    deezerTracks.set(id, { artist, title })
    answerJson(response, { data: [deezerTrack(id)], total: 1 })
  } else if (/^\/track\/\d+$/.test(path)) {
    // Songs of the catalog come with a track number of their own: every number has a preview.
    const id = Number(path.slice('/track/'.length))
    if (!deezerTracks.has(id)) {
      deezerTracks.set(id, { artist: 'Deezer', title: `Track ${id}` })
    }
    answerJson(response, deezerTrack(id))
  } else if (/^\/preview\/\d+\.mp3$/.test(path)) {
    void answerFile(response, new URL('preview.mp3', DEEZER_FILES), 'audio/mpeg')
  } else if (/^\/cover\/\d+\.jpg$/.test(path)) {
    void answerFile(response, new URL('cover.jpg', DEEZER_FILES), 'image/jpeg')
  } else {
    response.writeHead(404).end()
  }
}

function answerJson(response: ServerResponse, body: unknown, status = 200) {
  response.writeHead(status, { 'Content-Type': 'application/json;charset=utf-8' })
  response.end(JSON.stringify(body))
}

async function answerFile(response: ServerResponse, file: URL, type: string) {
  try {
    const content = await readFile(file)
    response.writeHead(200, { 'Content-Type': type })
    response.end(content)
  } catch {
    response.writeHead(404).end()
  }
}

function answerPoster(response: ServerResponse, file: string) {
  return answerFile(response, new URL(file, POSTERS), 'image/jpeg')
}

// What the thinking bots ask for, told by the words of the task, and what the fake model replies.
const THOUGHTS: [string, string][] = [
  [
    'Zeichne den Begriff',
    [
      'schwarz linie 440,620 470,240 530,240 560,620 440,620',
      'rot linie 455,430 545,430',
      'rot linie 448,520 552,520',
      'schwarz linie 455,240 455,170 545,170 545,240',
      'rot linie 445,170 500,110 555,170 445,170',
      'gelb linie 545,190 800,120',
      'gelb linie 545,215 800,280',
      'gelb linie 455,190 200,120',
      'gelb linie 455,215 200,280',
      'braun ellipse 500,650 180,40',
      'blau linie 100,690 200,670 300,690 400,670 500,690 600,670 700,690 800,670 900,690',
    ].join('\n'),
  ],
  ['Das Bild zeigt', 'Mondlaterne\nZaubertee\nWolkenboot'],
  ['fünf kurze Hinweise', 'Kennt jeder\nGibt es überall\nMan sieht es oft'],
  ['Welcher Begriff ist gesucht', 'Mondlaterne\nZaubertee\nWolkenboot'],
  ['Erfinde fünf', 'Schnurzel\nPlumpel\nKnorbel\nFirlefix\nTrallala'],
]

// What every recording says, with a hesitation that the server takes out.
const SPOKEN_ANSWER = 'Ähm, Zzzz Quatsch.'

async function answerLikeALanguageModel(request: IncomingMessage, response: ServerResponse) {
  const asked = await text(request)
  const reply = asked.includes('"input_audio"')
    ? SPOKEN_ANSWER
    : (THOUGHTS.find(([task]) => asked.includes(task))?.[1] ?? 'OK')
  answerJson(response, {
    id: 'fake',
    object: 'chat.completion',
    created: 1,
    model: 'fake',
    choices: [
      {
        index: 0,
        finish_reason: 'stop',
        logprobs: null,
        message: { role: 'assistant', content: reply, refusal: null },
      },
    ],
  })
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost')
  if (url.pathname.startsWith('/deezer/')) {
    answerDeezer(response, url)
  } else if (url.pathname === '/ai/chat/completions') {
    if (request.headers.authorization === `Bearer ${ACCEPTED_AI_KEY}`) {
      void answerLikeALanguageModel(request, response)
    } else {
      answerJson(response, { error: { message: 'Incorrect API key provided' } }, 401)
    }
  } else if (url.pathname === '/3/authentication') {
    const key =
      request.headers.authorization?.replace(/^Bearer /, '') ?? url.searchParams.get('api_key')
    if (key === ACCEPTED_KEY) {
      answerJson(response, { success: true, status_code: 1 })
    } else {
      answerJson(response, { success: false, status_code: 7 }, 401)
    }
  } else if (url.pathname === '/3/discover/movie') {
    const page = Number(url.searchParams.get('page') ?? '1')
    const movies =
      url.searchParams.get('with_genres') === WESTERN_GENRE ? [FAKE_WESTERN] : FAKE_MOVIES
    answerJson(response, {
      page,
      results: page === 1 ? movies : [],
      total_pages: 1,
      total_results: movies.length,
    })
  } else if (/^\/3\/movie\/\d+\/images$/.test(url.pathname)) {
    answerJson(response, { posters: [] })
  } else if (/^\/t\/p\/w500\/poster-\d+\.jpg$/.test(url.pathname)) {
    void answerPoster(response, url.pathname.slice('/t/p/w500/'.length))
  } else if (url.pathname.startsWith('/commons/')) {
    // A stand-in for upload.wikimedia.org: every picture of the zoom shows the same poster.
    void answerPoster(response, 'poster-1.jpg')
  } else {
    response.writeHead(404).end()
  }
})

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(Number(process.env.PORT ?? FAKE_TMDB_PORT))
}
