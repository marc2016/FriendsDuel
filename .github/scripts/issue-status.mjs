// Keeps issue status labels and the project board in step. Run by
// .github/workflows/issue-status.yml; see AGENTS.md for the states.
//
// One-time setup by the owner of the board:
//   1. Give the board's Status field the options Todo, In Progress, In Review, Done.
//   2. Store a token that may read and write Projects (fine-grained: account
//      permission "Projects: read and write"; classic: scope "project") as the
//      repository secret PROJECT_TOKEN.
//   3. Store the board's address, e.g. https://github.com/users/marc2016/projects/1,
//      as the repository variable PROJECT_URL.
//   4. Run the workflow once by hand, so that every issue gets a label and a card.
// Without the secret or the variable the labels are still kept, and the run warns.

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

/** Board column for an issue, from its state and labels. */
export function boardStatus(issue) {
  if (issue.state === 'closed') return 'Done';
  const names = issue.labels.map((l) => (typeof l === 'string' ? l : l.name));
  if (names.includes(STATUS.review)) return 'In Review';
  if (names.includes(STATUS.progress)) return 'In Progress';
  return 'Todo';
}

/** Parses https://github.com/(users|orgs)/<login>/projects/<n>. */
export function parseProjectUrl(url) {
  const m = /^https:\/\/github\.com\/(users|orgs)\/([^/]+)\/projects\/(\d+)/.exec(url || '');
  if (!m) return null;
  return { owner: m[1] === 'orgs' ? 'organization' : 'user', login: m[2], number: Number(m[3]) };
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
  return getIssue(issue.number);
}

// --- Project board (GraphQL only) -----------------------------------------------

let board; // { projectId, fieldId, options } once loaded, false when unavailable

async function graphql(query, variables) {
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${process.env.PROJECT_TOKEN}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GraphQL: ${res.status} ${JSON.stringify(json.errors || json)}`);
  return json.data;
}

async function loadBoard() {
  if (board !== undefined) return board;
  const where = parseProjectUrl(process.env.PROJECT_URL);
  if (!process.env.PROJECT_TOKEN || !where) {
    console.log(
      `::warning::Board not updated: ${!where ? 'repository variable PROJECT_URL is missing or not a project address' : 'secret PROJECT_TOKEN is missing'}. Labels are still kept.`,
    );
    return (board = false);
  }
  const data = await graphql(
    `query($login: String!, $number: Int!) {
      ${where.owner}(login: $login) {
        projectV2(number: $number) {
          id
          field(name: "Status") { ... on ProjectV2SingleSelectField { id options { id name } } }
        }
      }
    }`,
    { login: where.login, number: where.number },
  );
  const project = data[where.owner]?.projectV2;
  if (!project?.field?.id) {
    console.log('::warning::Board not updated: the project or its Status field was not found.');
    return (board = false);
  }
  const options = Object.fromEntries(project.field.options.map((o) => [o.name.toLowerCase(), o.id]));
  return (board = { projectId: project.id, fieldId: project.field.id, options });
}

async function syncBoard(issue) {
  const b = await loadBoard();
  if (!b) return;
  const status = boardStatus(issue);
  const optionId = b.options[status.toLowerCase()];
  if (!optionId) {
    console.log(`::warning::The board's Status field has no option "${status}".`);
    return;
  }
  const added = await graphql(
    `mutation($project: ID!, $content: ID!) {
      addProjectV2ItemById(input: { projectId: $project, contentId: $content }) { item { id } }
    }`,
    { project: b.projectId, content: issue.node_id },
  );
  await graphql(
    `mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) {
      updateProjectV2ItemFieldValue(input: {
        projectId: $project, itemId: $item, fieldId: $field, value: { singleSelectOptionId: $option }
      }) { projectV2Item { id } }
    }`,
    { project: b.projectId, item: added.addProjectV2ItemById.item.id, field: b.fieldId, option: optionId },
  );
  console.log(`#${issue.number}: board ${status}`);
}

// --- Event handlers -------------------------------------------------------------

async function onIssue(event) {
  let issue = event.issue;
  const hasStatus = issue.labels.some((l) => STATUS_LABELS.includes(l.name));
  if (event.action === 'opened' && !hasStatus) issue = await setStatusLabel(issue, STATUS.open);
  await syncBoard(issue);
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
    // Labels set with GITHUB_TOKEN start no new workflow run, so sync the board here.
    await syncBoard(await setStatusLabel(issue, label));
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
  const issues = (await listAll(`/repos/${REPO}/issues?state=all`)).filter((i) => !i.pull_request);
  const inReview = new Set();
  for (const pr of await listAll(`/repos/${REPO}/pulls?state=open`)) {
    if (!pr.draft && pr.head.repo?.full_name === REPO) closingIssues(pr.body).forEach((n) => inReview.add(n));
  }
  for (let issue of issues) {
    if (issue.state === 'open') {
      const names = issue.labels.map((l) => l.name);
      if (inReview.has(issue.number) && !names.includes(STATUS.review)) {
        issue = await setStatusLabel(issue, STATUS.review);
      } else if (!names.some((n) => STATUS_LABELS.includes(n))) {
        issue = await setStatusLabel(issue, STATUS.open);
      }
    }
    await syncBoard(issue);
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
