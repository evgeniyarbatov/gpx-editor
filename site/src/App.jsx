import { useEffect, useMemo, useState } from 'react'
import MapView from './MapView.jsx'
import { POINTS_PER_FILE } from './gpx/devices.js'
import { loadTracks } from './gpx/load.js'
import { processTrack } from './gpx/process.js'
import { zipSegments } from './gpx/zip.js'

const formatCount = (value) => value.toLocaleString()
const formatKm = (meters) => `${(meters / 1000).toFixed(1)} km`
const formatMeters = (meters) => `${meters.toFixed(1)} m`
const DEFAULT_TOLERANCE_METERS = 5

function DropZone({ failures, onFiles }) {
  const [over, setOver] = useState(false)

  return (
    <label
      htmlFor="gpx-file-input"
      onDragEnter={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) {
          return
        }
        setOver(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        onFiles(event.dataTransfer.files)
      }}
      className={`flex min-h-[240px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
        over
          ? 'border-black bg-black/[0.04]'
          : 'border-black/20 bg-black/[0.02] hover:border-black/40'
      }`}
    >
      <p className="text-sm font-medium">Drop GPX files here, or click to choose</p>
      <p className="text-xs text-black/55">
        Simplify until it fits your watch, then download the splits.
      </p>
      <Failures failures={failures} />
    </label>
  )
}

function Failures({ failures }) {
  if (!failures.length) {
    return null
  }

  return (
    <ul
      className="flex min-w-0 max-w-full flex-col gap-1 text-xs text-black"
      data-testid="parse-error"
    >
      {failures.map((failure, index) => (
        <li key={index} className="break-words">
          {failure.fileName}: {failure.message}
        </li>
      ))}
    </ul>
  )
}

function TrackPicker({ tracks, selectedIndex, onSelect }) {
  return (
    <div
      className="grid max-h-64 w-full gap-2 overflow-y-auto [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]"
      data-testid="track-list"
    >
      {tracks.map((track, index) => (
        <button
          key={track.stem}
          type="button"
          aria-pressed={index === selectedIndex}
          onClick={() => onSelect(index)}
          className={`flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
            index === selectedIndex
              ? 'border-black bg-black/[0.04]'
              : 'border-black/15 hover:border-black'
          }`}
        >
          <span className="truncate">{track.fileName}</span>
          <span className="shrink-0 text-black/55">
            {formatKm(track.distance)}
          </span>
        </button>
      ))}
    </div>
  )
}

const processForExport = (track, toleranceMeters, isBatch) =>
  processTrack({
    points: track.points,
    toleranceMeters,
    namePrefix: isBatch ? track.stem : '',
  })

const saveZip = (segments) => {
  const url = URL.createObjectURL(
    new Blob([zipSegments(segments)], { type: 'application/zip' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'gpx-editor.zip'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

function App() {
  const [tracks, setTracks] = useState([])
  const [failures, setFailures] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loadId, setLoadId] = useState(0)
  const [toleranceMeters, setToleranceMeters] = useState(
    DEFAULT_TOLERANCE_METERS,
  )

  const selected = tracks[selectedIndex]
  const isBatch = tracks.length > 1

  const processed = useMemo(
    () => selected && processForExport(selected, toleranceMeters, isBatch),
    [selected, toleranceMeters, isBatch],
  )

  const segments = useMemo(
    () =>
      (processed?.segments ?? []).map((segment) => ({
        ...segment,
        url: URL.createObjectURL(
          new Blob([segment.gpx], { type: 'application/gpx+xml' }),
        ),
      })),
    [processed],
  )

  useEffect(() => {
    return () => {
      segments.forEach((segment) => URL.revokeObjectURL(segment.url))
    }
  }, [segments])

  const loadGpxFiles = async (fileList) => {
    // Copied before any await: clearing the input empties its live FileList.
    const files = Array.from(fileList)
    if (!files.length) {
      return
    }

    const loaded = await loadTracks(files)
    setTracks(loaded.tracks)
    setFailures(loaded.failures)
    setSelectedIndex(0)
    setLoadId((id) => id + 1)
    setToleranceMeters(DEFAULT_TOLERANCE_METERS)
  }

  return (
    <div className="min-h-screen px-5 py-8 text-black sm:px-8 sm:py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <input
          id="gpx-file-input"
          className="sr-only"
          data-testid="gpx-file-input"
          type="file"
          accept=".gpx"
          multiple
          onChange={(event) => {
            loadGpxFiles(event.target.files)
            event.target.value = ''
          }}
        />

        {processed ? (
          <>
            <section className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:p-5">
              <p className="truncate text-sm font-medium">
                {isBatch
                  ? `${tracks.length} GPX files`
                  : tracks[0].fileName}
              </p>
              <label
                htmlFor="gpx-file-input"
                className="shrink-0 cursor-pointer rounded-full border border-black/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] hover:border-black"
              >
                Replace
              </label>
            </section>

            <Failures failures={failures} />

            {isBatch && (
              <TrackPicker
                tracks={tracks}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
              />
            )}

            <MapView
              fitId={`${loadId}-${selectedIndex}`}
              original={processed.cropped}
              simplified={processed.simplified.points}
              errorSegments={processed.error.segments}
              errorScale={Math.max(toleranceMeters, processed.error.max, 1)}
            />

            <section className="flex flex-col gap-3">
              <Stat
                testId="stat-points"
                data-from={processed.cropped.length}
                data-to={processed.simplified.points.length}
                label="Points"
                value={`${formatCount(processed.cropped.length)} → ${formatCount(processed.simplified.points.length)}`}
              />
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <label
                    className="text-xs font-semibold uppercase tracking-[0.22em]"
                    htmlFor="accuracy-slider"
                  >
                    Accuracy
                  </label>
                  <span className="text-sm font-medium">
                    {toleranceMeters.toFixed(1)} m
                  </span>
                </div>
                <input
                  id="accuracy-slider"
                  className="accuracy-slider w-full"
                  data-testid="accuracy-slider"
                  type="range"
                  min="0"
                  max="20"
                  step="0.5"
                  value={toleranceMeters}
                  onChange={(event) =>
                    setToleranceMeters(Number(event.target.value))
                  }
                />
                <p className="text-xs text-black/55">
                  Max drift from the original. Splits at {POINTS_PER_FILE}{' '}
                  points.{isBatch && ' Applies to every file.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                <Stat
                  testId="stat-files"
                  data-count={segments.length}
                  data-points-per-file={POINTS_PER_FILE}
                  data-device="garmin"
                  label="Files"
                  value={formatCount(segments.length)}
                />
                <Stat
                  testId="stat-max-error"
                  data-meters={processed.error.max}
                  label="Max error"
                  value={formatMeters(processed.error.max)}
                />
                <Stat
                  testId="stat-mean-error"
                  data-meters={processed.error.mean}
                  label="Mean error"
                  value={formatMeters(processed.error.mean)}
                />
                <Stat
                  testId="stat-original"
                  data-meters={processed.originalDistance}
                  label="Original"
                  value={formatKm(processed.originalDistance)}
                />
                <Stat
                  testId="stat-simplified"
                  data-meters={processed.simplifiedDistance}
                  label="Simplified"
                  value={formatKm(processed.simplifiedDistance)}
                />
              </div>
            </section>

            {segments.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.22em]">
                    Download
                  </h2>
                  {(isBatch || segments.length > 1) && (
                    <button
                      type="button"
                      data-testid="download-all"
                      onClick={() =>
                        saveZip(
                          tracks.flatMap(
                            (track) =>
                              processForExport(track, toleranceMeters, isBatch)
                                .segments,
                          ),
                        )
                      }
                      className="cursor-pointer rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-black/80"
                    >
                      {isBatch ? `Download all ${tracks.length} tracks` : 'Download all'}{' '}
                      (.zip)
                    </button>
                  )}
                </div>
                <div
                  className="grid w-full gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]"
                  data-testid="download-list"
                >
                  {segments.map((segment, index) => (
                    <a
                      key={segment.name}
                      href={segment.url}
                      download={`${segment.name}.gpx`}
                      data-testid={`download-segment-${index}`}
                      data-points={segment.pointCount}
                      className="flex items-center justify-between gap-3 rounded-xl border border-black/15 px-4 py-3 text-sm font-medium transition hover:border-black"
                    >
                      <span>Segment {index + 1}</span>
                      <span className="text-black/55">
                        {segment.distanceKm} km ·{' '}
                        {formatCount(segment.pointCount)} pts
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <DropZone failures={failures} onFiles={loadGpxFiles} />
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, testId, ...data }) {
  return (
    <div className="flex flex-col gap-0.5" data-testid={testId} {...data}>
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/45">
        {label}
      </span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  )
}

export default App
