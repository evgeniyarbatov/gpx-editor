import { buildGpx } from './build.js'
import { distanceMeters } from './geo.js'
import { uniqueName } from './names.js'

export const splitPoints = (points, pointsPerFile, namePrefix = '') => {
  const segments = []
  const taken = new Set()
  let distance = 0
  let currentPoints = []
  let pointCount = 0
  let previousPoint = null

  for (let index = 0; index < points.length; index += 1) {
    const point = points[index]

    if (pointCount > 0 && previousPoint) {
      distance += distanceMeters(previousPoint, point)
    }

    if (pointCount > 0 && pointCount % pointsPerFile === 0) {
      segments.push(segmentFrom(currentPoints, distance, namePrefix, taken))
      currentPoints = []
    }

    currentPoints.push(point)
    previousPoint = point
    pointCount += 1
  }

  if (currentPoints.length) {
    segments.push(segmentFrom(currentPoints, distance, namePrefix, taken))
  }

  return segments
}

const segmentFrom = (currentPoints, distance, namePrefix, taken) => {
  const distanceKm = Math.round(distance / 1000)
  const label = `${distanceKm}km`
  const name = uniqueName(namePrefix ? `${namePrefix}-${label}` : label, taken)
  return {
    name,
    distanceKm,
    pointCount: currentPoints.length,
    gpx: buildGpx(currentPoints, name),
  }
}
