import { supabase } from '@/lib/supabase'
import { generateInviteCode } from '@/lib/utils'
import type { Couple } from '@/types'

export async function createCouple(partnerAProfileId: string): Promise<Couple> {
  const inviteCode = generateInviteCode()
  const { data, error } = await supabase
    .from('couples')
    .insert({ partner_a_id: partnerAProfileId, invite_code: inviteCode })
    .select()
    .single()
  if (error) throw error
  return data as Couple
}

export async function getCoupleForProfile(profileId: string): Promise<Couple | null> {
  const { data, error } = await supabase
    .from('couples')
    .select('*')
    .or(`partner_a_id.eq.${profileId},partner_b_id.eq.${profileId}`)
    .maybeSingle()
  if (error) throw error
  return data as Couple | null
}

export async function joinCoupleByCode(code: string, partnerBProfileId: string): Promise<Couple> {
  const upperCode = code.trim().toUpperCase()
  const { data: existing, error: fetchError } = await supabase
    .from('couples')
    .select('*')
    .eq('invite_code', upperCode)
    .is('partner_b_id', null)
    .single()
  if (fetchError) throw new Error('Invalid or already used invite code')
  if (existing.partner_a_id === partnerBProfileId) throw new Error('You cannot join your own couple')

  const { data, error } = await supabase
    .from('couples')
    .update({ partner_b_id: partnerBProfileId, paired_at: new Date().toISOString() })
    .eq('id', existing.id)
    .select()
    .single()
  if (error) throw error
  return data as Couple
}

export async function updateCouple(coupleId: string, updates: Partial<Pick<Couple, 'anniversary_date'>>) {
  const { data, error } = await supabase
    .from('couples')
    .update(updates)
    .eq('id', coupleId)
    .select()
    .single()
  if (error) throw error
  return data as Couple
}
