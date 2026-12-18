import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import {
  activeChangeProblems,
  archiveProblems,
  closedIssues,
  issuesOfProposal,
} from './check-openspec-issues.mjs'

function changesDir(changes) {
  const dir = join(mkdtempSync(join(tmpdir(), 'openspec-issues-')), 'changes')
  for (const [path, content] of Object.entries(changes)) {
    mkdirSync(join(dir, path, '..'), { recursive: true })
    writeFileSync(join(dir, path), content)
  }
  return dir
}

test('reads the issue from an issue line in line 3', () => {
  assert.deepEqual(issuesOfProposal('# Proposal\n\nIssue: #34\n\n## Why\n'), [34])
})

test('reads several issues from an issues line', () => {
  assert.deepEqual(issuesOfProposal('# Proposal\n\nIssues: #12, #13\n'), [12, 13])
})

test('ignores an issue line after line 10', () => {
  const text = `${'line\n'.repeat(10)}Issue: #40\n`
  assert.deepEqual(issuesOfProposal(text), [])
})

test('ignores an issue that is only mentioned in the text', () => {
  assert.deepEqual(issuesOfProposal('# Proposal\n\n## Why\n\nsiehe #40\n'), [])
})

test('accepts any case and spaces around colon and commas', () => {
  assert.deepEqual(issuesOfProposal('ISSUES :#5 ,#6'), [5, 6])
})

test('requires the issue line to be a whole line', () => {
  assert.deepEqual(issuesOfProposal('Siehe Issue: #40\nIssue: #40 und mehr\n'), [])
})

test('reads an issue closed with Closes', () => {
  assert.deepEqual(closedIssues('Text\n\nCloses #34\n'), [34])
})

test('does not count Refs or a bare number as closing', () => {
  assert.deepEqual(closedIssues('Refs #34\nsiehe #35\n'), [])
})

test('reads other keyword forms with an optional colon', () => {
  assert.deepEqual(closedIssues('fixes: #18\nResolved #34\nFIX #7'), [18, 34, 7])
})

test('closes only the number directly after a keyword', () => {
  assert.deepEqual(closedIssues('Closes #12, #13'), [12])
})

test('reads an issue closed with the repository name', () => {
  assert.deepEqual(closedIssues('Closes marc2016/friendsduel#2'), [2])
})

test('does not count a keyword inside another word', () => {
  assert.deepEqual(closedIssues('Encloses #3\nprefix #4'), [])
})

test('accepts an active change that names its issue', () => {
  const dir = changesDir({ 'add-pixel-look/proposal.md': '# Proposal\n\nIssue: #34\n' })
  assert.deepEqual(activeChangeProblems(dir), [])
})

test('reports an active change without an issue line with path and expected form', () => {
  const dir = changesDir({ 'add-quiz/proposal.md': '# Proposal\n\n## Why\n' })
  const problems = activeChangeProblems(dir)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /changes\/add-quiz\/proposal\.md/)
  assert.match(problems[0], /Issue: #<n>/)
})

test('reports an active change without proposal', () => {
  const dir = changesDir({ 'add-quiz/.openspec.yaml': 'schema: spec-driven\n' })
  const problems = activeChangeProblems(dir)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /changes\/add-quiz\/proposal\.md/)
  assert.match(problems[0], /fehlt/)
})

test('does not check archived changes or files next to the changes', () => {
  const dir = changesDir({
    'add-pixel-look/proposal.md': 'Issue: #34\n',
    'archive/2026-11-01-old/proposal.md': '# Proposal\n\n## Why\n',
    'notes.md': 'no change\n',
  })
  assert.deepEqual(activeChangeProblems(dir), [])
})

test('reports several active changes without issue in one run', () => {
  const dir = changesDir({
    'add-quiz/proposal.md': '# Proposal\n',
    'add-tv/proposal.md': '# Proposal\n',
  })
  const problems = activeChangeProblems(dir)
  assert.equal(problems.length, 2)
  assert.match(problems.join('\n'), /add-quiz/)
  assert.match(problems.join('\n'), /add-tv/)
})

const PIXEL_ARCHIVE = 'archive/2026-12-20-add-pixel-look'

test('accepts an archived change whose issue the description closes', () => {
  const dir = changesDir({ [`${PIXEL_ARCHIVE}/proposal.md`]: 'Issue: #34\n' })
  assert.deepEqual(archiveProblems([join(dir, PIXEL_ARCHIVE)], 'Closes #34'), [])
})

test('reports an archived change whose issue the description only references', () => {
  const dir = changesDir({ [`${PIXEL_ARCHIVE}/proposal.md`]: 'Issue: #34\n' })
  const problems = archiveProblems([join(dir, PIXEL_ARCHIVE)], 'Refs #34')
  assert.equal(problems.length, 1)
  assert.match(problems[0], /add-pixel-look/)
  assert.match(problems[0], /#34/)
})

test('accepts two archived changes closed with other keyword forms', () => {
  const dir = changesDir({
    'archive/2026-12-20-add-broadcast-primetime-look/proposal.md': 'Issue: #18\n',
    [`${PIXEL_ARCHIVE}/proposal.md`]: 'Issue: #34\n',
  })
  const archived = [
    join(dir, 'archive/2026-12-20-add-broadcast-primetime-look'),
    join(dir, PIXEL_ARCHIVE),
  ]
  assert.deepEqual(archiveProblems(archived, 'fixes: #18\nResolved #34'), [])
})

test('reports the second issue when one keyword precedes two numbers', () => {
  const dir = changesDir({ 'archive/2026-12-20-add-quiz/proposal.md': 'Issues: #12, #13\n' })
  const problems = archiveProblems([join(dir, 'archive/2026-12-20-add-quiz')], 'Closes #12, #13')
  assert.equal(problems.length, 1)
  assert.match(problems[0], /#13/)
})

test('reports an archived change without issue line', () => {
  const dir = changesDir({ 'archive/2026-12-20-add-quiz/proposal.md': '# Proposal\n' })
  const problems = archiveProblems([join(dir, 'archive/2026-12-20-add-quiz')], 'Closes #12')
  assert.equal(problems.length, 1)
  assert.match(problems[0], /add-quiz\/proposal\.md/)
  assert.match(problems[0], /Issue: #<n>/)
})
