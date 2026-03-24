import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAppStore } from './use-app-store'
import { getProfile } from '@/services/profiles'
import { getCoupleForProfile } from '@/services/couples'
import { getProfileById } from '@/services/profiles'

export function useAuth() {
  const { profile, couple, partnerProfile, isAuthLoading, setProfile, setCouple, setPartnerProfile, setAuthLoading, reset } =
    useAppStore()

  useEffect(() => {
    const loadUserData = async (userId: string) => {
      try {
        const profileData = await getProfile(userId)
        setProfile(profileData)

        const coupleData = await getCoupleForProfile(profileData.id)
        setCouple(coupleData)

        if (coupleData) {
          const partnerId =
            coupleData.partner_a_id === profileData.id ? coupleData.partner_b_id : coupleData.partner_a_id
          if (partnerId) {
            const partnerData = await getProfileById(partnerId)
            setPartnerProfile(partnerData)
          }
        }
      } catch {
        // profile may not exist yet for new users
      } finally {
        setAuthLoading(false)
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        loadUserData(data.session.user.id)
      } else {
        setAuthLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserData(session.user.id)
      } else {
        reset()
        setAuthLoading(false)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [setProfile, setCouple, setPartnerProfile, setAuthLoading, reset])

  return { profile, couple, partnerProfile, isAuthLoading }
}
