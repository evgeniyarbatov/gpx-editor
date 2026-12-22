import { strToU8, zipSync } from 'fflate'

export const zipSegments = (segments) =>
  zipSync(
    Object.fromEntries(
      segments.map((segment) => [`${segment.name}.gpx`, strToU8(segment.gpx)]),
    ),
  )
