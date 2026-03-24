import { supabase } from '@/lib/supabase'
import type { Moment } from '@/types'

export async function sendMoment(
  coupleId: string,
  senderId: string,
  feelingId: string,
  messageText: string | null,
): Promise<Moment> {
  const { data, error } = await supabase
    .from('moments')
    .insert({ couple_id: coupleId, sender_id: senderId, feeling_id: feelingId, message_text: messageText })
    .select()
    .single()
  if (error) throw error
  return data as Moment
}

export async function getMoment(momentId: string): Promise<Moment> {
  const { data, error } = await supabase
    .from('moments')
    .select('*')
    .eq('id', momentId)
    .single()
  if (error) throw error
  return data as Moment
}

export async function getRecentMoments(coupleId: string, limit = 10): Promise<Moment[]> {
  const { data, error } = await supabase
    .from('moments')
    .select('*')
    .eq('couple_id', coupleId)
    .order('sent_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data as Moment[]
}

export async function markMomentOpened(momentId: string): Promise<void> {
  const { error } = await supabase
    .from('moments')
    .update({ opened_at: new Date().toISOString() })
    .eq('id', momentId)
  if (error) throw error
}
