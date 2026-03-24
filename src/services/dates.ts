import { supabase } from '@/lib/supabase'
import type { DatePlan } from '@/types'

export async function getDatePlans(coupleId: string): Promise<DatePlan[]> {
  const { data, error } = await supabase
    .from('date_plans')
    .select('*')
    .eq('couple_id', coupleId)
    .order('date_time', { ascending: true })
  if (error) throw error
  return data as DatePlan[]
}

export async function createDatePlan(
  coupleId: string,
  createdBy: string,
  plan: Pick<DatePlan, 'title' | 'description' | 'date_time' | 'location'>,
): Promise<DatePlan> {
  const { data, error } = await supabase
    .from('date_plans')
    .insert({ couple_id: coupleId, created_by: createdBy, ...plan })
    .select()
    .single()
  if (error) throw error
  return data as DatePlan
}

export async function updateDatePlan(planId: string, updates: Partial<DatePlan>): Promise<DatePlan> {
  const { data, error } = await supabase
    .from('date_plans')
    .update(updates)
    .eq('id', planId)
    .select()
    .single()
  if (error) throw error
  return data as DatePlan
}

export async function deleteDatePlan(planId: string): Promise<void> {
  const { error } = await supabase.from('date_plans').delete().eq('id', planId)
  if (error) throw error
}
