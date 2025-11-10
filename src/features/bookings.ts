import { supabase } from '../lib/supabaseClient'
import { generateJitsiRoomUrl } from '../lib/jitsi'

export type CreateBookingInput = {
  responderId: string
  mode: 'online' | 'in_person'
  startAt?: string
  endAt?: string
  skillFocusId?: string
  locationText?: string
}

export async function createBooking(input: CreateBookingInput) {
  const {
    responderId,
    mode,
    startAt,
    endAt,
    skillFocusId,
    locationText,
  } = input

  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr) throw userErr
  if (!user) return null

  const jitsiUrl = mode === 'online' ? generateJitsiRoomUrl() : null

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      requester_id: user.id,
      responder_id: responderId,
      mode,
      start_at: startAt ?? null,
      end_at: endAt ?? null,
      skill_focus_id: skillFocusId ?? null,
      location_text: locationText ?? null,
      jitsi_room_url: jitsiUrl,
      status: 'requested',
    })
    .select('id')
    .single()

  if (error) {
    // eslint-disable-next-line no-console
    console.error('createBooking error', error)
    return null
  }
  return data
}
