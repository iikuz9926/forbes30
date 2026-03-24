import { supabase } from '@/lib/supabase'
import type { SharedGoal } from '@/types'

export async function getGoals(coupleId: string): Promise<SharedGoal[]> {
  const { data, error } = await supabase
    .from('shared_goals')
    .select('*')
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as SharedGoal[]
}

export async function createGoal(
  coupleId: string,
  goal: Pick<SharedGoal, 'title' | 'description' | 'target_date'>,
): Promise<SharedGoal> {
  const { data, error } = await supabase
    .from('shared_goals')
    .insert({ couple_id: coupleId, ...goal })
    .select()
    .single()
  if (error) throw error
  return data as SharedGoal
}

export async function updateGoalProgress(goalId: string, progress: number): Promise<SharedGoal> {
  const updates: Partial<SharedGoal> = { progress }
  if (progress >= 100) {
    updates.completed_at = new Date().toISOString()
  }
  const { data, error } = await supabase
    .from('shared_goals')
    .update(updates)
    .eq('id', goalId)
    .select()
    .single()
  if (error) throw error
  return data as SharedGoal
}

export async function deleteGoal(goalId: string): Promise<void> {
  const { error } = await supabase.from('shared_goals').delete().eq('id', goalId)
  if (error) throw error
}
