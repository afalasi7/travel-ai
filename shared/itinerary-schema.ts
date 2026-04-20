import { z } from 'zod'

export const dayItemSchema = z.object({
  type: z.enum(['activity', 'restaurant', 'hotel', 'transport', 'note', 'budget']),
  title: z.string().min(1),
  description: z.string().optional(),
})

export const tripDaySchema = z.object({
  id: z.string(),
  date: z.string(),
  items: z.array(dayItemSchema),
})

export const tripCitySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
  days: z.array(tripDaySchema),
})

export const itinerarySchema = z.object({
  title: z.string().min(1),
  summary: z.string().optional(),
  cities: z.array(tripCitySchema).min(1).max(3),
})

export const itineraryPatchSchema = z.object({
  summary: z.string().optional(),
  cityUpdates: z.array(
    z.object({
      cityId: z.string(),
      dayUpdates: z.array(
        z.object({
          dayId: z.string(),
          items: z.array(dayItemSchema),
        }),
      ),
    }),
  ),
})

export type Itinerary = z.infer<typeof itinerarySchema>
export type ItineraryPatch = z.infer<typeof itineraryPatchSchema>
