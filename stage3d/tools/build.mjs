// Exports the 3D show for the browser: node stage3d/tools/build.mjs [--out folder] [--gzip]
// Runs its tests instead: node stage3d/tools/build.mjs --test
//
// Godot and its web template come from the releases of Godot on GitHub, checked against the sums
// below, and stay in ~/.cache/friendsduel. Whoever has Godot 4.8 installed can name it in GODOT; on
// macOS and Windows that is the only way.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync, inflateRawSync } from 'node:zlib'

const VERSION = '4.8'
const RELEASE = `https://github.com/godotengine/godot/releases/download/${VERSION}-stable`
const EDITORS = {
  x64: {
    file: `Godot_v${VERSION}-stable_linux.x86_64`,
    sha512:
      '3b56f9fe8f0ea24c9af9ed820d6f7897664aef4aa0fba5fa8cfc2ed6022782bba1a7a1ca69b940e680b0e942b3e154c651db1609c9eb9c96f31f2fad8352193b',
  },
  arm64: {
    file: `Godot_v${VERSION}-stable_linux.arm64`,
    sha512:
      'c137be7214ece88592209cb92d9b6e23c841941a2ddd919469232cff6acd284d9122cdec958bc791277da62b0520d828c370894601cbffc087054bcfa90a289c',
  },
}
const TEMPLATE = {
  file: 'web_nothreads_release.zip',
  sha256: 'db4f4b1b66353f7e33e0f190dc2e608e50970a1995e8ad9628e8d2852e57105a',
}

const project = fileURLToPath(new URL('..', import.meta.url))
const cache = join(homedir(), '.cache', 'friendsduel', `godot-${VERSION}`)
const outAt = process.argv.indexOf('--out')
const out = resolve(outAt > 0 ? process.argv[outAt + 1] : join(project, '../web/public/stage3d'))

async function download(url, range) {
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await fetch(url, range ? { headers: { Range: `bytes=${range}` } } : {})
      if (answer.status !== (range ? 206 : 200)) throw new Error(`${url}: ${answer.status}`)
      return Buffer.from(await answer.arrayBuffer())
    } catch (error) {
      if (attempt === 4) throw error
      await new Promise((done) => setTimeout(done, attempt * 2000))
    }
  }
}

function checked(content, algorithm, sum, name) {
  const actual = createHash(algorithm).update(content).digest('hex')
  if (actual !== sum) throw new Error(`${name} has the ${algorithm} ${actual}, expected ${sum}`)
  return content
}

// Finds a file in the directory at the end of a zip archive.
function entryOf(directory, name) {
  for (let at = directory.indexOf('PK\x01\x02', 0, 'latin1'); at >= 0; ) {
    const nameLength = directory.readUInt16LE(at + 28)
    if (directory.toString('utf8', at + 46, at + 46 + nameLength) === name) {
      return {
        method: directory.readUInt16LE(at + 10),
        size: directory.readUInt32LE(at + 20),
        offset: directory.readUInt32LE(at + 42),
      }
    }
    at += 46 + nameLength + directory.readUInt16LE(at + 30) + directory.readUInt16LE(at + 32)
    if (directory.readUInt32LE(at) !== 0x02014b50) break
  }
  throw new Error(`${name} is not in the archive`)
}

function unpacked(entry, packed) {
  const start = 30 + packed.readUInt16LE(26) + packed.readUInt16LE(28)
  const content = packed.subarray(start, start + entry.size)
  return entry.method === 0 ? content : inflateRawSync(content)
}

function directoryIn(tail, tailOffset) {
  const end = tail.lastIndexOf('PK\x05\x06', undefined, 'latin1')
  return tail.subarray(tail.readUInt32LE(end + 16) - tailOffset, end)
}

async function godot() {
  if (process.env.GODOT) return process.env.GODOT
  const editor = process.platform === 'linux' ? EDITORS[process.arch] : undefined
  if (!editor) throw new Error(`Install Godot ${VERSION} and name its program in GODOT.`)
  const program = join(cache, editor.file)
  if (!existsSync(program)) {
    console.log(`Downloading Godot ${VERSION} …`)
    const url = `${RELEASE}/${editor.file}.zip`
    const archive = checked(await download(url), 'sha512', editor.sha512, url)
    const entry = entryOf(directoryIn(archive, 0), editor.file)
    writeFileSync(program, unpacked(entry, archive.subarray(entry.offset)))
    chmodSync(program, 0o755)
  }
  return program
}

// The templates of all platforms are one archive of 1.3 GB, so only the needed part is fetched.
async function template() {
  const file = join(cache, TEMPLATE.file)
  if (!existsSync(file)) {
    console.log('Downloading the web template …')
    const url = `${RELEASE}/Godot_v${VERSION}-stable_export_templates.tpz`
    const { headers } = await fetch(url, { method: 'HEAD' })
    const length = Number(headers.get('content-length'))
    const tailOffset = length - 65536
    const tail = await download(url, `${tailOffset}-${length - 1}`)
    const entry = entryOf(directoryIn(tail, tailOffset), `templates/${TEMPLATE.file}`)
    const packed = await download(url, `${entry.offset}-${entry.offset + entry.size + 1024}`)
    writeFileSync(file, checked(unpacked(entry, packed), 'sha256', TEMPLATE.sha256, TEMPLATE.file))
  }
  return file
}

mkdirSync(cache, { recursive: true })
const program = await godot()
const run = (...args) =>
  execFileSync(program, ['--headless', '--path', project, ...args], { stdio: 'inherit' })
if (process.argv.includes('--test')) {
  run('--import')
  run('--script', 'res://tests/run.gd')
  process.exit()
}
const templateFile = await template()
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
run('--import')

// The preset in the repository names no place on a disk, so the export reads a completed copy.
const presets = join(project, 'export_presets.cfg')
const preset = readFileSync(presets, 'utf8')
try {
  writeFileSync(
    presets,
    preset.replace('custom_template/release=""', `custom_template/release="${templateFile}"`),
  )
  run('--export-release', 'Web', join(out, 'stage3d.html'))
} finally {
  writeFileSync(presets, preset)
}

// The page starts the engine itself and Godot plays no sound.
for (const file of readdirSync(out)) {
  if (!/^stage3d\.(js|wasm|pck)$/.test(file)) rmSync(join(out, file))
}
// The licence of Godot has to go with it.
copyFileSync(join(project, 'GODOT-LICENSE.txt'), join(out, 'GODOT-LICENSE.txt'))
for (const file of ['stage3d.js', 'stage3d.wasm', 'stage3d.pck']) {
  if (!existsSync(join(out, file))) throw new Error(`The export has no ${file}`)
  if (process.argv.includes('--gzip')) {
    writeFileSync(join(out, `${file}.gz`), gzipSync(readFileSync(join(out, file)), { level: 9 }))
  }
}
console.log(`The 3D show is in ${out}`)
