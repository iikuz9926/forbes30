import { supabase } from '@/lib/supabase'
import type { Message } from '@/types'

export async function getMessages(coupleId: string, limit = 50): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: true })
    .limit(limit)
  if (error) throw error
  return data as Message[]
}

export async function sendMessage(coupleId: string, senderId: string, content: string): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert({ couple_id: coupleId, sender_id: senderId, content: content.trim() })
    .select()
    .single()
  if (error) throw error
  return data as Message
}

export async function markMessagesRead(coupleId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('couple_id', coupleId)
    .neq('sender_id', userId)
    .is('read_at', null)
  if (error) throw error
}

export function subscribeToMessages(coupleId: string, onMessage: (message: Message) => void) {
  return supabase
    .channel(`messages:${coupleId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `couple_id=eq.${coupleId}` },
      (payload) => onMessage(payload.new as Message),
    )
    .subscribe()
}
