import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

const SCRIPT = join(import.meta.dirname, 'check-openspec-issues.mjs')
const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
}

function repository(files) {
  const dir = mkdtempSync(join(tmpdir(), 'openspec-issues-repo-'))
  git(dir, 'init', '-q', '-b', 'main')
  commit(dir, files)
  return dir
}

function commit(dir, files) {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), content)
  }
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'change')
}

function git(dir, ...args) {
  return execFileSync('git', args, { cwd: dir, env: GIT_ENV, encoding: 'utf8' })
}

function check(dir, ...args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: 'utf8' })
}

const MAIN = {
  'openspec/changes/add-pixel-look/proposal.md': '# Proposal\n\nIssue: #34\n',
  'openspec/changes/archive/2026-11-01-old/proposal.md': '# Proposal\n\n## Why\n',
}

test('a local run without arguments succeeds when every active change names its issue', () => {
  const result = check(repository(MAIN))
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /OpenSpec-Issues: alles verknüpft/)
})

test('a local run fails with code 1 and lists every violation', () => {
  const result = check(
    repository({
      ...MAIN,
      'openspec/changes/add-quiz/proposal.md': '# Proposal\n',
      'openspec/changes/add-tv/.openspec.yaml': 'schema: spec-driven\n',
    }),
  )
  assert.equal(result.status, 1)
  assert.match(result.stderr, /openspec\/changes\/add-quiz\/proposal\.md/)
  assert.match(result.stderr, /openspec\/changes\/add-tv\/proposal\.md: fehlt/)
  assert.doesNotMatch(result.stdout, /alles verknüpft/)
})

function archivingBranch() {
  const dir = repository(MAIN)
  git(dir, 'checkout', '-q', '-b', 'archive-pixel-look')
  mkdirSync(join(dir, 'openspec/changes/archive/2026-12-20-add-pixel-look'))
  renameSync(
    join(dir, 'openspec/changes/add-pixel-look/proposal.md'),
    join(dir, 'openspec/changes/archive/2026-12-20-add-pixel-look/proposal.md'),
  )
  rmdirSync(join(dir, 'openspec/changes/add-pixel-look'))
  commit(dir, {})
  return dir
}

function bodyFile(dir, body) {
  const file = join(dir, '..', `${Date.now()}-${Math.random()}-body.md`)
  writeFileSync(file, body)
  return file
}

test('a PR run succeeds when the description closes the issue of the archived change', () => {
  const dir = archivingBranch()
  const result = check(
    dir,
    '--base',
    'main',
    '--pr-body',
    bodyFile(dir, 'Archiviert.\n\nCloses #34\n'),
  )
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /alles verknüpft/)
})

test('a PR run fails and names the issue when the description does not close it', () => {
  const dir = archivingBranch()
  const result = check(dir, '--base', 'main', '--pr-body', bodyFile(dir, 'Archiviert, Refs #34\n'))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /add-pixel-look.*#34/)
})

test('a PR run without archiving needs nothing in an empty description', () => {
  const dir = repository(MAIN)
  git(dir, 'checkout', '-q', '-b', 'add-ci-check')
  commit(dir, {
    'openspec/changes/check-openspec-issue-links/proposal.md': '# Proposal\n\nIssue: #2\n',
  })
  const result = check(dir, '--base', 'main', '--pr-body', bodyFile(dir, ''))
  assert.equal(result.status, 0, result.stderr)
})

test('a run with a base but without description file stops with code 2 and a usage message', () => {
  const result = check(repository(MAIN), '--base', 'main')
  assert.equal(result.status, 2)
  assert.match(result.stderr, /--pr-body/)
  assert.doesNotMatch(result.stdout, /alles verknüpft/)
})

test('a run with a description file but without base stops with code 2', () => {
  const dir = repository(MAIN)
  const result = check(dir, '--pr-body', bodyFile(dir, 'Closes #34'))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /--base/)
})

test('a run with a missing description file stops with code 2 naming the file', () => {
  const result = check(repository(MAIN), '--base', 'main', '--pr-body', 'missing-body.md')
  assert.equal(result.status, 2)
  assert.match(result.stderr, /missing-body\.md/)
})

test('a run with an unknown base stops with code 2 naming the base', () => {
  const dir = repository(MAIN)
  const result = check(dir, '--base', 'origin/nirgends', '--pr-body', bodyFile(dir, ''))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /origin\/nirgends/)
})

test('a run with an unknown option stops with code 2 and a usage message', () => {
  const result = check(repository(MAIN), '--basis', 'main')
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Aufruf:/)
})
