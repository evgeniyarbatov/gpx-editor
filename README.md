# GPX Editor

Split large GPX files into segments small enough for a Garmin device, in the browser. For runners, hikers and cyclists whose watch rejects a long route.

How it works, step by step: [docs/architecture.md](docs/architecture.md).

Open several files at once to process each one with the same accuracy setting and download everything as a ZIP. Files are processed on your device and never uploaded.

Site: https://evgeniyarbatov.github.io/gpx-editor/

## How to run

- Local dev server: `make run` (runs `npm run dev` in `site/`).
- Tests: `make test` (unit tests, then Playwright against a real GPX download).
- Deploy: push to `main`. GitHub Pages runs tests, then builds `site/` and publishes it.
- `make deploy` only builds locally; it does not publish.
