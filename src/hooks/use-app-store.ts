import { create } from 'zustand'
import type { Profile, Couple } from '@/types'

interface AppState {
  profile: Profile | null
  couple: Couple | null
  partnerProfile: Profile | null
  isAuthLoading: boolean
  setProfile: (profile: Profile | null) => void
  setCouple: (couple: Couple | null) => void
  setPartnerProfile: (profile: Profile | null) => void
  setAuthLoading: (loading: boolean) => void
  reset: () => void
}

export const useAppStore = create<AppState>((set) => ({
  profile: null,
  couple: null,
  partnerProfile: null,
  isAuthLoading: true,
  setProfile: (profile) => set({ profile }),
  setCouple: (couple) => set({ couple }),
  setPartnerProfile: (partnerProfile) => set({ partnerProfile }),
  setAuthLoading: (isAuthLoading) => set({ isAuthLoading }),
  reset: () => set({ profile: null, couple: null, partnerProfile: null }),
}))
