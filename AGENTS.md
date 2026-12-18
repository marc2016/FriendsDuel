# Working on FriendsDuel

Several people work on this project, each possibly with their own AI agent. The to-do list
is kept in [GitHub Issues](https://github.com/marc2016/FriendsDuel/issues), so that everyone
sees at once who works on what, independent of branches.

## The to-do list

Each task is one issue. Its state is shown by labels:

| State       | How it shows                                                  |
| ----------- | ------------------------------------------------------------- |
| Open        | Label `status: open`, nobody assigned                         |
| In progress | Label `status: in progress`, the person assigned              |
| In review   | Label `status: in review`, set when a PR that closes it opens |
| Done        | Issue closed, normally by the pull request                    |

Every issue also has one area label: `area: core` (the game itself), `area: around`
(accounts, settings, looks, administration) or `area: release` (CI, build, installation,
process). Bugs additionally get `bug`.

`.github/workflows/issue-status.yml` keeps the status labels in step with pull requests:
a new issue without one gets `status: open`, an open pull request that closes an issue
sets `status: in review`, and a draft or a pull request closed without merge sets
`status: in progress` again.

## Rules for agents

Follow these steps for every task that changes the code or the documentation. Skip
them only for questions, reviews and other work that changes nothing.

1. **Look before you start.** Search the open issues for the task:
   `gh api -X GET search/issues -f q='repo:marc2016/FriendsDuel is:issue is:open <words>'`
   or list them with `gh api 'repos/marc2016/FriendsDuel/issues?state=open&per_page=100'`.
2. **If someone already works on it** (label `status: in progress` or `status: in review`,
   or anyone assigned, whatever the label says), stop and tell the user who is assigned and
   which branch or pull request is linked. Do not work on it in parallel unless the user says so.
3. **If no issue exists, create one** with a short English title, a sentence or two on
   what and why, an area label and `status: open`.
4. **Mark it as in progress** when you start: replace `status: open` with
   `status: in progress`, assign the user, and comment with the branch you work on.
   The user's GitHub login is the one the session acts as: `gh api user --jq .login`.
   ```bash
   gh api -X DELETE 'repos/marc2016/FriendsDuel/issues/<n>/labels/status:%20open'
   gh api repos/marc2016/FriendsDuel/issues/<n>/labels -f 'labels[]=status: in progress'
   gh api repos/marc2016/FriendsDuel/issues/<n>/assignees -f 'assignees[]=<login>'
   ```
   Work on one branch per issue, made from the latest `main` and named after the issue:
   `<n>-<issue title in kebab case>`, for example `42-export-as-pdf`. Do not use a name
   made up for the session; if your environment prescribes one, ask the user before you push.
5. **Link the work.** Commit messages and the pull request reference the issue, and the
   pull request says `Closes #<n>`, so that the merge closes it. A commit message is a
   short English summary that ends with the issue, for example `Add PDF export (#42)`.
6. **If you stop without finishing**, leave a comment with what is done and what is
   missing, and set the label back to `status: open` if nobody continues.
7. **New ideas** that come up along the way become new issues with `status: open`,
   instead of being done on the side.
8. **Keep the README simple.** It shows players what FriendsDuel can do, with screenshots, and
   gives only a short quick start. Technical details belong in `docs/betrieb.md` (running it:
   Compose, settings, backups, TMDB) and `docs/entwicklung.md` (structure, local start, checks,
   OpenSpec). Where a spec or task says "the README", write it there.
9. **Show images inline in issues and pull requests.** Screenshots and mockups must appear
   as pictures, not as links:
   - Commit the image to the repository and name it in English, for example `phone-lobby.png`,
     never `handy-…`: some cloud sandboxes rewrite image links whose name contains "handy" on
     the way to GitHub, so they only show as a link.
   - Embed it as an HTML image with a raw URL pinned to a commit SHA, not to a branch, which
     breaks once the branch is deleted:
     `<img src="https://raw.githubusercontent.com/marc2016/FriendsDuel/<sha>/docs/…/phone-lobby.png" width="320" alt="…">`
   - After posting, read the issue, comment or pull request back
     (`gh api repos/marc2016/FriendsDuel/issues/<n> --jq .body`). If an image line shows
     backticks around the URL, a missing `!` or `&lt;img`, fix it and post again.

## Game content

The games are meant for a relaxed, nice evening. Questions, terms, answers, accepted forms,
hints and jokes, in content packs and in code, therefore contain nothing about:

- the Holocaust and Nazi crimes, including people known mainly for them
- war, battles, terror and victims of violence
- dictators, tyrants, conquerors, war criminals and terrorists
- disasters with many victims, crimes and suicide

When in doubt, leave the entry out. If a delivered entry breaks this rule, switch it off with
a new migration instead of deleting it.
