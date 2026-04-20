import { createUserSupabaseClient } from './supabase-user.js'

type CreateTripInput = {
  title: string
  destinationSummary: string
}

export async function listTripsForUser(accessToken: string, userId: string) {
  const supabase = createUserSupabaseClient(accessToken)
  const { data, error } = await supabase
    .from('trips')
    .select('id,title,destination_summary,starts_on,ends_on,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) {
    throw error
  }

  return data
}

export async function createTripForUser(
  accessToken: string,
  userId: string,
  input: CreateTripInput,
) {
  const supabase = createUserSupabaseClient(accessToken)
  const { data, error } = await supabase
    .from('trips')
    .insert({
      user_id: userId,
      title: input.title,
      destination_summary: input.destinationSummary,
      itinerary: {},
    })
    .select('id,title,destination_summary')
    .single()

  if (error) {
    throw error
  }

  return data
}
