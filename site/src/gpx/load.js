import { pathDistanceMeters } from './geo.js'
import { uniqueName } from './names.js'
import { parseGpxPoints } from './parse.js'

export const loadTracks = async (files) => {
  const tracks = []
  const failures = []
  const taken = new Set()

  for (const file of files) {
    try {
      const points = parseGpxPoints(await file.text())
      const stem = uniqueName(file.name.replace(/\.gpx$/i, ''), taken)
      tracks.push({
        stem,
        fileName: file.name,
        points,
        distance: pathDistanceMeters(points),
      })
    } catch (error) {
      failures.push({ fileName: file.name, message: error.message })
    }
  }

  return { tracks, failures }
}
