import { readFile } from 'node:fs/promises'
import { createServer, type ServerResponse } from 'node:http'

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

function answerJson(response: ServerResponse, body: unknown, status = 200) {
  response.writeHead(status, { 'Content-Type': 'application/json;charset=utf-8' })
  response.end(JSON.stringify(body))
}

async function answerPoster(response: ServerResponse, file: string) {
  try {
    const poster = await readFile(new URL(file, POSTERS))
    response.writeHead(200, { 'Content-Type': 'image/jpeg' })
    response.end(poster)
  } catch {
    response.writeHead(404).end()
  }
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost')
  if (url.pathname === '/3/authentication') {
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
