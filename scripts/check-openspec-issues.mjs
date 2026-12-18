import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { parseArgs } from 'node:util'

const ISSUE_LINE = /^\s*issues?\s*:\s*(#\d+(?:\s*,\s*#\d+)*)\s*$/i

export function issuesOfProposal(text) {
  for (const line of text.split(/\r?\n/).slice(0, 10)) {
    const match = ISSUE_LINE.exec(line)
    if (match) {
      return match[1].split(',').map((issue) => Number(issue.trim().slice(1)))
    }
  }
  return []
}

const CLOSING_KEYWORD =
  /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+(?:marc2016\/friendsduel)?#(\d+)\b/gi

export function closedIssues(body) {
  return [...body.matchAll(CLOSING_KEYWORD)].map((match) => Number(match[1]))
}

function issuesOfChange(change) {
  const proposal = join(change, 'proposal.md')
  if (!existsSync(proposal)) {
    return { problem: `${proposal}: fehlt` }
  }
  const issues = issuesOfProposal(readFileSync(proposal, 'utf8'))
  if (issues.length === 0) {
    return { problem: `${proposal}: keine Zeile \`Issue: #<n>\` in den ersten zehn Zeilen` }
  }
  return { issues }
}

export function activeChangeProblems(changesDir) {
  return readdirSync(changesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'archive')
    .flatMap((entry) => issuesOfChange(join(changesDir, entry.name)).problem ?? [])
}

export function archiveProblems(archived, body) {
  const closed = closedIssues(body)
  return archived.flatMap((change) => {
    const { issues, problem } = issuesOfChange(change)
    if (problem) {
      return [problem]
    }
    return issues
      .filter((issue) => !closed.includes(issue))
      .map(
        (issue) =>
          `${change}: die PR-Beschreibung schließt #${issue} nicht (etwa mit \`Closes #${issue}\`)`,
      )
  })
}

const ARCHIVED_PROPOSAL = /^openspec\/changes\/archive\/[^/]+\/proposal\.md$/

export function archivedChanges(base) {
  return execFileSync(
    'git',
    ['diff', '--no-renames', '--diff-filter=A', '--name-only', `${base}...HEAD`],
    { encoding: 'utf8' },
  )
    .split('\n')
    .filter((path) => ARCHIVED_PROPOSAL.test(path))
    .map((path) => dirname(path))
}

const USAGE = `Aufruf: node scripts/check-openspec-issues.mjs [--base <ref> --pr-body <datei>]
--base und --pr-body gehören zusammen.`

function isCommit(ref) {
  const result = spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], {
    stdio: 'ignore',
  })
  return result.status === 0
}

function invocationProblem({ base, 'pr-body': prBody }) {
  if ((base === undefined) !== (prBody === undefined)) {
    return USAGE
  }
  if (prBody !== undefined && !existsSync(prBody)) {
    return `Datei mit der PR-Beschreibung nicht gefunden: ${prBody}`
  }
  if (base !== undefined && !isCommit(base)) {
    return `Basis unbekannt: ${base}`
  }
  return undefined
}

function parseOptions() {
  try {
    return parseArgs({ options: { base: { type: 'string' }, 'pr-body': { type: 'string' } } })
      .values
  } catch {
    return undefined
  }
}

function main() {
  const values = parseOptions()
  const invalid = values ? invocationProblem(values) : USAGE
  if (invalid) {
    console.error(invalid)
    process.exitCode = 2
    return
  }
  const problems = activeChangeProblems(join('openspec', 'changes'))
  if (values.base !== undefined) {
    problems.push(
      ...archiveProblems(archivedChanges(values.base), readFileSync(values['pr-body'], 'utf8')),
    )
  }
  if (problems.length > 0) {
    problems.forEach((problem) => console.error(problem))
    process.exitCode = 1
    return
  }
  console.log('OpenSpec-Issues: alles verknüpft')
}

if (process.argv[1] === import.meta.filename) {
  main()
}
