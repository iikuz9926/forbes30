import { supabase } from '@/lib/supabase'
import type { Milestone } from '@/types'

export async function getMilestones(coupleId: string): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('couple_id', coupleId)
    .order('date', { ascending: false })
  if (error) throw error
  return data as Milestone[]
}

export async function createMilestone(
  coupleId: string,
  milestone: Pick<Milestone, 'title' | 'date' | 'type' | 'note'>,
): Promise<Milestone> {
  const { data, error } = await supabase
    .from('milestones')
    .insert({ couple_id: coupleId, ...milestone })
    .select()
    .single()
  if (error) throw error
  return data as Milestone
}

export async function deleteMilestone(milestoneId: string): Promise<void> {
  const { error } = await supabase.from('milestones').delete().eq('id', milestoneId)
  if (error) throw error
}
