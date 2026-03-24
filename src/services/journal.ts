import { supabase } from '@/lib/supabase'
import type { JournalEntry } from '@/types'

export async function getJournalEntries(coupleId: string, userId: string): Promise<JournalEntry[]> {
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('couple_id', coupleId)
    .or(`visibility.eq.shared,user_id.eq.${userId}`)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as JournalEntry[]
}

export async function createJournalEntry(
  coupleId: string,
  userId: string,
  entry: Pick<JournalEntry, 'title' | 'content' | 'visibility'>,
): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .insert({ couple_id: coupleId, user_id: userId, ...entry })
    .select()
    .single()
  if (error) throw error
  return data as JournalEntry
}

export async function updateJournalEntry(
  entryId: string,
  updates: Partial<Pick<JournalEntry, 'title' | 'content' | 'visibility'>>,
): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .update(updates)
    .eq('id', entryId)
    .select()
    .single()
  if (error) throw error
  return data as JournalEntry
}

export async function deleteJournalEntry(entryId: string): Promise<void> {
  const { error } = await supabase.from('journal_entries').delete().eq('id', entryId)
  if (error) throw error
}
