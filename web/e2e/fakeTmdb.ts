import { readFile } from 'node:fs/promises'
import { createServer, type ServerResponse } from 'node:http'

// A stand-in for TMDB in browser tests: a few known movies and their posters, no key check.

export const FAKE_TMDB_PORT = 8091

// Only poster round tests talk to a server that knows a TMDB key; the others keep a server
// without one, so that the round types offered to them stay as they were.
export const POSTER_SERVER_PORT = 8082
export const POSTER_APP_PORT = 5174

export const FAKE_MOVIES = [1, 2, 3, 4, 5].map((n) => ({
  id: 7000 + n,
  title: `Testfilm ${n}`,
  original_title: `Test Movie ${n}`,
  poster_path: `/poster-${n}.jpg`,
}))

const POSTERS = new URL('./fake-tmdb/', import.meta.url)

function answerJson(response: ServerResponse, body: unknown) {
  response.writeHead(200, { 'Content-Type': 'application/json;charset=utf-8' })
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
  if (url.pathname === '/3/discover/movie') {
    const page = Number(url.searchParams.get('page') ?? '1')
    answerJson(response, {
      page,
      results: page === 1 ? FAKE_MOVIES : [],
      total_pages: 1,
      total_results: FAKE_MOVIES.length,
    })
  } else if (/^\/3\/movie\/\d+\/images$/.test(url.pathname)) {
    answerJson(response, { posters: [] })
  } else if (/^\/t\/p\/w500\/poster-\d+\.jpg$/.test(url.pathname)) {
    void answerPoster(response, url.pathname.slice('/t/p/w500/'.length))
  } else {
    response.writeHead(404).end()
  }
})

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(Number(process.env.PORT ?? FAKE_TMDB_PORT))
}
