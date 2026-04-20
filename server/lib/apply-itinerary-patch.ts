import type { Itinerary, ItineraryPatch } from '../../shared/itinerary-schema'

export function applyItineraryPatch(current: Itinerary, patch: ItineraryPatch): Itinerary {
  return {
    ...current,
    summary: patch.summary ?? current.summary,
    cities: current.cities.map((city) => {
      const cityUpdate = patch.cityUpdates.find((update) => update.cityId === city.id)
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
