import { supabase } from '@/lib/supabase'
import type { MoodCheckin } from '@/types'

export async function getMoodCheckins(coupleId: string, limit = 14): Promise<MoodCheckin[]> {
  const { data, error } = await supabase
    .from('mood_checkins')
    .select('*')
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data as MoodCheckin[]
}

export async function createMoodCheckin(
  coupleId: string,
  userId: string,
  moodScore: number,
  note: string | null,
): Promise<MoodCheckin> {
  const { data, error } = await supabase
    .from('mood_checkins')
    .insert({ couple_id: coupleId, user_id: userId, mood_score: moodScore, note })
    .select()
    .single()
  if (error) throw error
  return data as MoodCheckin
}

export async function getLatestMoodCheckin(coupleId: string, userId: string): Promise<MoodCheckin | null> {
  const { data, error } = await supabase
    .from('mood_checkins')
    .select('*')
    .eq('couple_id', coupleId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data as MoodCheckin | null
}
