## Language

- Code is in English: identifiers, file names, CSS classes, HTML ids, comments, test names,
  developer-facing error messages and the README.
- Spanish is the game's main language: everything the player reads is in Spanish or in Catalan,
  except the questions written in Catalan or English, whose prompt, options and explanation are in
  their own language.
  The screens follow the language the player picks (CA / ES, from the browser the first time); the
  questions keep their own, whatever the interface says.
  An English question's explanation glosses each key English word with its Spanish meaning in
  brackets, e.g. «Hot» ({caliente}). Braces mark Spanish words inside a Catalan or English
  prompt or explanation, so they are read as Spanish.
  Keep it in data and markup, apart from the logic, so other languages can be added later.
- Everything written to the repository is in English: commit messages, branch names, pull
  requests and issues.

## Documents

- Design specs go in `docs/specs/` and implementation plans in `docs/plans/` (not
  `docs/superpowers/`).

## Changelog

- Every change a player or a teacher would notice gets a line in `CHANGELOG.md`, under the date it
  lands and in English, before the commit is proposed. A question batch gets one line ("10
  questions added"), never one line per question.
- `BACKLOG.md` holds only work not started. When an item is done, delete it from there and write
  its line in `CHANGELOG.md`; the design, if there was one, stays in `docs/specs/`.

## Question batches

- A batch is reviewed from its review table, not by playing: the table carries every prompt,
  option and answer, `npm test` checks the data and the length limits, and the Playwright suite
  drives the real game. A manual play on a phone is only for a change to a screen or a layout.

## Worktrees

- A worktree is removed once its pull request is merged: `git worktree remove <directory>`, then
  `git branch -D <branch>`. No review worktree is kept for later.

## Pull requests

- Every pull request description has, right after its summary, the Markdown link
  `[Play this branch](https://htmlpreview.github.io/?https://github.com/icougil/Ayudante-de-Papa-Noel/blob/refs/pull/<number>/head/index.html)`
  so the branch can be played on a phone before merging, and its last version stays playable
  after the merge; only the words show, not the address. Add it right after creating the PR,
  once its number is known.
- A screenshot goes in the description only when the screen itself changes: a view, a layout,
  a colour, the app bar, a dialog. When the UI is untouched — questions, question data, docs,
  build — the PR carries no screenshot; the `Play this branch` link is enough.
