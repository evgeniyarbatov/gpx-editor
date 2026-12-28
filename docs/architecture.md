# How GPX Editor works

A single page that makes long GPX tracks fit on a Garmin device. Files are read, changed and zipped in the browser. There is no server, so a track never leaves the computer.

```
GPX files ──► read points ──► reverse or pick a start ──► remove points ──► cut every 1000
(load.js,      (process.js)                              (simplify.js)      points (split.js)
 parse.js)                                                    │                  │
                                                     how far off is it?     one GPX each
                                                         (error.js)              │
                                                              │                  ▼
                                                        shown on the map    ZIP (zip.js)
```

## Steps

1. **Load** (`load.js`, `parse.js`). Each file is read on its own. A broken file is reported and the others continue.
2. **Prepare** (`process.js`). Optionally turns the track around or starts it at another point.
3. **Simplify** (`simplify.js`). Removes points that barely change the line. The accuracy setting is how many metres the new line may be off.
4. **Measure** (`error.js`). Works out how far the simplified line is from the original, so the map can show what was lost.
5. **Split** (`split.js`). Starts a new file every 1000 points, the limit in `devices.js`. Each file is named after the distance reached so far, such as `21km`.
6. **Download** (`build.js`, `zip.js`). Writes the GPX files and packs them.

`App.jsx` holds the settings and results, and `MapView.jsx` draws them. Everything in `site/src/gpx/` is plain functions without any interface code, which is why it is easy to test.

## Publishing

A push to `main` runs the tests, builds the page and publishes it to GitHub Pages. If a test fails, the live site stays as it was.
