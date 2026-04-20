import type { Itinerary } from './itinerary-schema.js'

type TripItinerarySeed = {
  id: string
  title: string
  destination_summary: string
  starts_on: string | null
  ends_on: string | null
}

const FALLBACK_TRIP_SUMMARY = 'Pick the key stops, pacing, and stays for this trip.'

export function deriveTripItinerary(seed: TripItinerarySeed): Itinerary {
  const extractedCityNames = extractCityNames(seed.destination_summary)
  const cityRanges = buildCityRanges(
    seed.starts_on,
    seed.ends_on,
    extractedCityNames.length,
  )
  const cityNames = extractedCityNames.slice(0, cityRanges.length)

  return {
    title: seed.title,
    summary: seed.destination_summary || FALLBACK_TRIP_SUMMARY,
    cities: cityNames.map((cityName, cityIndex) => {
      const range = cityRanges[cityIndex]
      const dayDates = range.dayDates.length > 0 ? range.dayDates : ['Plan this day']

      return {
        id: `city-${slugify(cityName)}-${seed.id}`,
        name: cityName,
        startDate: range.startDate,
        endDate: range.endDate,
        days: dayDates.map((dayDate, dayIndex) => ({
          id: `day-${cityIndex + 1}-${dayIndex + 1}-${seed.id}`,
          date: dayDate,
          items: [
            {
              type: cityIndex === 0 && dayIndex === 0 ? 'activity' : 'note',
              title:
                cityIndex === 0 && dayIndex === 0
                  ? `Arrive in ${cityName} and map the first must-dos`
                  : `Shape the ${cityName} plan around one anchor stop and a realistic pace`,
            },
          ],
        })),
      }
    }),
  }
}

function extractCityNames(destinationSummary: string) {
  const tokens = destinationSummary
    .split(/,|\/|\band\b|&/i)
    .map((value) => value.trim())
    .filter(Boolean)

  const uniqueTokens = Array.from(new Set(tokens))

  if (uniqueTokens.length > 0) {
    return uniqueTokens.slice(0, 3)
  }

  return ['Trip planning']
}

function buildCityRanges(
  startsOn: string | null,
  endsOn: string | null,
  cityCount: number,
) {
  const totalDays = getInclusiveDayCount(startsOn, endsOn)

  if (!totalDays) {
    return Array.from({ length: cityCount }, () => ({
      startDate: 'Dates TBD',
      endDate: 'Dates TBD',
      dayDates: ['Plan this day'],
    }))
  }

  const citySlots = Math.min(cityCount, totalDays)
  const spans = Array.from({ length: citySlots }, (_value, index) =>
    allocateSpanLength(totalDays, citySlots, index),
  )

  let cursor = new Date(`${startsOn}T00:00:00.000Z`)

  return spans.map((spanLength) => {
    const cityStart = formatIsoDate(cursor)
    const dayDates = Array.from({ length: spanLength }, () => {
      const currentDate = formatIsoDate(cursor)
      cursor = addDays(cursor, 1)
      return currentDate
    })

    return {
      startDate: cityStart,
      endDate: dayDates[dayDates.length - 1] ?? cityStart,
      dayDates,
    }
  })
}

function getInclusiveDayCount(startsOn: string | null, endsOn: string | null) {
  if (!startsOn || !endsOn) {
    return null
  }

  const startDate = new Date(`${startsOn}T00:00:00.000Z`)
  const endDate = new Date(`${endsOn}T00:00:00.000Z`)

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return null
  }

  const milliseconds = endDate.getTime() - startDate.getTime()
  const dayCount = Math.floor(milliseconds / 86_400_000) + 1

  return dayCount > 0 ? dayCount : null
}

function allocateSpanLength(totalDays: number, cityCount: number, index: number) {
  const baseSpan = Math.floor(totalDays / cityCount)
  const remainder = totalDays % cityCount
  return baseSpan + (index < remainder ? 1 : 0)
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date)
  nextDate.setUTCDate(nextDate.getUTCDate() + days)
  return nextDate
}

function formatIsoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug || 'city'
}
