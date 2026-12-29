# gpx-editor

Splits large GPX files into smaller segments compatible with Garmin.
Static site in `site/`, deployed to GitHub Pages.

## Key files

- `site/` — the web app (Node/npm project).
- `.github/workflows/pages.yml` — test, then build and publish `site/dist`.
- `Makefile` — `run` (local dev), `install`, `test`, `deploy` (local build only).

## How to run

`make run` starts the local dev server (`npm run dev` in `site/`). `make setup`
installs `site/` dependencies first if needed. `make test` runs unit tests (fail if coverage drops) then
Playwright e2e (installs Chromium and its system libraries if needed). Push to `main` to publish; the
Pages workflow runs tests before deploy. `make deploy` builds `site/dist`
locally.

## Conventions / gotchas

- Production URL is `https://evgeniyarbatov.github.io/gpx-editor/`. The Pages
  build sets `VITE_BASE=/gpx-editor/`.

## Design principles

- **For strangers:** anyone with a large GPX file and a Garmin device can use it without instructions.
- **Files stay in the browser.** Parsing, splitting and zipping happen client-side; there is no upload.
- **One job:** split tracks to fit device limits. It is not a general GPX editor.

## Before you finish a change

- Search for functions, files, settings and dependencies the change left unused, and delete them. Don't comment code out.
- In the same commit, correct whatever the change made wrong in `README.md`, `docs/` and this file. Fix stale lines you come across.
- If the project's purpose or audience changed, rewrite the opening of `README.md` and this file, and propose a new GitHub description.
- Run the tests. The `upkeep` workflow also fails on broken doc links, documented `make` targets that don't exist, and unused Python code.
