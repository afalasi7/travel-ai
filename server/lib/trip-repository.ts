type CreateTripInput = {
  title: string
  destinationSummary: string
}

export async function listTripsForUser(userId: string) {
  const { supabaseAdmin } = await import('./supabase-admin.js')
  const { data, error } = await supabaseAdmin
    .from('trips')
    .select('id,title,destination_summary,starts_on,ends_on,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) {
    throw error
  }

  return data
}

export async function createTripForUser(userId: string, input: CreateTripInput) {
  const { supabaseAdmin } = await import('./supabase-admin.js')
  const { data, error } = await supabaseAdmin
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
