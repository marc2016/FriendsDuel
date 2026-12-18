// Keeps the status labels of issues in step with their pull requests. Run by
// .github/workflows/issue-status.yml; see AGENTS.md for the states.
// Run it once by hand to give every open issue a status label.

import { readFileSync } from 'node:fs';

export const STATUS = {
  open: 'status: open',
  progress: 'status: in progress',
  review: 'status: in review',
};
const STATUS_LABELS = Object.values(STATUS);

const API = process.env.GITHUB_API_URL || 'https://api.github.com';
const REPO = process.env.GITHUB_REPOSITORY;

// --- pure helpers -----------------------------------------------------------

/** Issue numbers a PR body closes with Closes/Fixes/Resolves #n (this repo only). */
export function closingIssues(body) {
  const numbers = new Set();
  const re = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s+#(\d+)\b/gi;
  for (const m of (body || '').matchAll(re)) numbers.add(Number(m[1]));
  return [...numbers];
}

// --- GitHub REST --------------------------------------------------------------

async function rest(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (method === 'DELETE' && res.status === 404) return null; // label already gone
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function listAll(path) {
  const items = [];
  for (let page = 1; ; page++) {
    const sep = path.includes('?') ? '&' : '?';
    const batch = await rest('GET', `${path}${sep}per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

const getIssue = (n) => rest('GET', `/repos/${REPO}/issues/${n}`);

/** Gives an issue exactly one status label; returns the updated issue. */
async function setStatusLabel(issue, label) {
  const names = issue.labels.map((l) => l.name);
  for (const old of names.filter((n) => STATUS_LABELS.includes(n) && n !== label)) {
    await rest('DELETE', `/repos/${REPO}/issues/${issue.number}/labels/${encodeURIComponent(old)}`);
  }
  if (!names.includes(label)) {
    await rest('POST', `/repos/${REPO}/issues/${issue.number}/labels`, { labels: [label] });
  }
  console.log(`#${issue.number}: ${label}`);
}

// --- Event handlers -------------------------------------------------------------

async function onIssue(event) {
  const issue = event.issue;
  const hasStatus = issue.labels.some((l) => STATUS_LABELS.includes(l.name));
  if (event.action === 'opened' && !hasStatus) await setStatusLabel(issue, STATUS.open);
}

/** Sets a status on the open issues (not PRs) among the given numbers. */
async function setIssues(numbers, label) {
  for (const n of numbers) {
    let issue;
    try {
      issue = await getIssue(n);
    } catch (e) {
      console.log(`::warning::#${n} not found: ${e.message}`);
      continue;
    }
    if (issue.pull_request || issue.state !== 'open') continue;
    await setStatusLabel(issue, label);
  }
}

async function onPullRequest(event) {
  const pr = event.pull_request;
  if (pr.head.repo?.full_name !== REPO) {
    console.log('::notice::Pull request from a fork: set the issue labels by hand.');
    return;
  }
  const linked = closingIssues(pr.body);
  if (event.action !== 'closed' && pr.state === 'closed') return; // e.g. edited after closing
  if (event.action === 'closed') {
    // A merge closes the issues itself, and that event moves them to Done.
    if (!pr.merged) await setIssues(linked, STATUS.progress);
    return;
  }
  await setIssues(linked, pr.draft ? STATUS.progress : STATUS.review);
  if (event.action === 'edited' && event.changes?.body) {
    const dropped = closingIssues(event.changes.body.from).filter((n) => !linked.includes(n));
    await setIssues(dropped, STATUS.progress);
  }
}

async function onDispatch() {
  const issues = (await listAll(`/repos/${REPO}/issues?state=open`)).filter((i) => !i.pull_request);
  const inReview = new Set();
  for (const pr of await listAll(`/repos/${REPO}/pulls?state=open`)) {
    if (!pr.draft && pr.head.repo?.full_name === REPO) closingIssues(pr.body).forEach((n) => inReview.add(n));
  }
  for (const issue of issues) {
    const names = issue.labels.map((l) => l.name);
    if (inReview.has(issue.number) && !names.includes(STATUS.review)) {
      await setStatusLabel(issue, STATUS.review);
    } else if (!names.some((n) => STATUS_LABELS.includes(n))) {
      await setStatusLabel(issue, STATUS.open);
    }
  }
}

async function main() {
  const name = process.env.GITHUB_EVENT_NAME;
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (name === 'issues') await onIssue(event);
  else if (name === 'pull_request') await onPullRequest(event);
  else if (name === 'workflow_dispatch') await onDispatch();
  else console.log(`Nothing to do for ${name}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.log(`::error::${e.message}`);
    process.exit(1);
  });
}
