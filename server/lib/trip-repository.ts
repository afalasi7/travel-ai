import { createUserSupabaseClient } from './supabase-user.js'
import type { Itinerary } from '../../shared/itinerary-schema.js'

type CreateTripInput = {
  title: string
  destinationSummary: string
}

type PersistedChatMessageInput = {
  role: 'user' | 'assistant'
  content: string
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

export async function getTripWorkspaceForUser(
  accessToken: string,
  userId: string,
  tripId: string,
) {
  const supabase = createUserSupabaseClient(accessToken)
  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select('id,title,destination_summary,starts_on,ends_on,updated_at,itinerary')
    .eq('id', tripId)
    .eq('user_id', userId)
    .maybeSingle()

  if (tripError) {
    throw tripError
  }

  if (!trip) {
    return null
  }

  const { data: chatMessages, error: chatError } = await supabase
    .from('chat_messages')
    .select('id,role,content,created_at')
    .eq('trip_id', tripId)
    .order('message_order', { ascending: true })

  if (chatError) {
    throw chatError
  }

  return {
    trip,
    chatMessages,
  }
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

export async function persistChatTurnForTrip(
  accessToken: string,
  tripId: string,
  itinerary: Itinerary,
  messages: [PersistedChatMessageInput, PersistedChatMessageInput],
) {
  const supabase = createUserSupabaseClient(accessToken)
  const [userMessage, assistantMessage] = messages
  const { error } = await supabase.rpc('persist_trip_chat_turn', {
    p_trip_id: tripId,
    p_user_message: userMessage.content,
    p_assistant_message: assistantMessage.content,
    p_itinerary: itinerary,
  })

  if (error) {
    throw error
  }
}
