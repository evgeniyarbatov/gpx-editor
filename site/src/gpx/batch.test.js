import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { courseGpx, makeCoursePoints } from '../../test/course.js'
import { loadTracks } from './load.js'
import { parseGpxPoints } from './parse.js'
import { processTrack } from './process.js'
import { zipSegments } from './zip.js'

const file = (name, text) => ({ name, text: async () => text })
const points = makeCoursePoints()

describe('batch', () => {
  it('keeps good tracks and reports each unreadable file', async () => {
    const { tracks, failures } = await loadTracks([
      file('day1.gpx', courseGpx(points)),
      file('notes.gpx', 'not a gpx file'),
      file('Day1.GPX', courseGpx(points.slice(0, 10))),
    ])

    expect(tracks.map((track) => track.stem)).toEqual(['day1', 'Day1-2'])
    expect(tracks[1].points).toHaveLength(10)
    expect(failures.map((failure) => failure.fileName)).toEqual(['notes.gpx'])
  })

  it('zips every segment even when rounded distances repeat', () => {
    const segments = ['day1', 'day2'].flatMap(
      (namePrefix) =>
        processTrack({ points, namePrefix, pointsPerFile: 20 }).segments,
    )
    const entries = unzipSync(zipSegments(segments))

    expect(segments).toHaveLength(66)
    expect(Object.keys(entries)).toHaveLength(66)
    segments.forEach((segment) => {
      const xml = strFromU8(entries[`${segment.name}.gpx`])
      expect(xml).toContain(`<name>${segment.name}</name>`)
      expect(parseGpxPoints(xml)).toHaveLength(segment.pointCount)
    })
  })
})
