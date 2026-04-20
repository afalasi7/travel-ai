import type { Itinerary, ItineraryPatch } from '../../shared/itinerary-schema.js'

type City = Itinerary['cities'][number]
type CityUpdate = ItineraryPatch['cityUpdates'][number]

export function applyItineraryPatch(current: Itinerary, patch: ItineraryPatch): Itinerary {
  const cityById = new Map<string, City>(current.cities.map((city): [string, City] => [city.id, city]))
  const updatedCityIds = new Set<string>()

  for (const cityUpdate of patch.cityUpdates) {
    if (!cityById.has(cityUpdate.cityId)) {
      throw new Error(`Unknown cityId in itinerary patch: ${cityUpdate.cityId}`)
    }

    if (updatedCityIds.has(cityUpdate.cityId)) {
      throw new Error(`Duplicate cityId in itinerary patch: ${cityUpdate.cityId}`)
    }

    updatedCityIds.add(cityUpdate.cityId)

    const city = cityById.get(cityUpdate.cityId)!
    const dayIds = new Set(city.days.map((day) => day.id))
    const updatedDayIds = new Set<string>()

    for (const dayUpdate of cityUpdate.dayUpdates) {
      if (!dayIds.has(dayUpdate.dayId)) {
        throw new Error(`Unknown dayId in itinerary patch for city ${cityUpdate.cityId}: ${dayUpdate.dayId}`)
      }

      if (updatedDayIds.has(dayUpdate.dayId)) {
        throw new Error(`Duplicate dayId in itinerary patch for city ${cityUpdate.cityId}: ${dayUpdate.dayId}`)
      }

      updatedDayIds.add(dayUpdate.dayId)
    }
  }

  return {
    ...current,
    summary: patch.summary ?? current.summary,
    cities: current.cities.map((city: City) => {
      const cityUpdate = patch.cityUpdates.find((update): update is CityUpdate => update.cityId === city.id)
      if (!cityUpdate) return city

      return {
        ...city,
        days: city.days.map((day) => {
          const dayUpdate = cityUpdate.dayUpdates.find((update) => update.dayId === day.id)
          return dayUpdate ? { ...day, items: dayUpdate.items } : day
        }),
      }
    }),
  }
}
