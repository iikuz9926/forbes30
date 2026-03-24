export interface Profile {
  id: string
  user_id: string
  display_name: string
  avatar_url: string | null
  love_language: string | null
  shortcut_setup_complete: boolean
  created_at: string
}

export interface Couple {
  id: string
  partner_a_id: string
  partner_b_id: string | null
  invite_code: string
  paired_at: string | null
  anniversary_date: string | null
}

export interface Moment {
  id: string
  couple_id: string
  sender_id: string
  feeling_id: string
  message_text: string | null
  sent_at: string
  opened_at: string | null
}

export interface Message {
  id: string
  couple_id: string
  sender_id: string
  content: string
  read_at: string | null
  created_at: string
}

export interface DatePlan {
  id: string
  couple_id: string
  title: string
  description: string | null
  date_time: string | null
  location: string | null
  status: string
  created_by: string | null
}

export interface SharedGoal {
  id: string
  couple_id: string
  title: string
  description: string | null
  target_date: string | null
  progress: number
  completed_at: string | null
}

export interface MoodCheckin {
  id: string
  user_id: string
  couple_id: string
  mood_score: number
  note: string | null
  created_at: string
}

export interface JournalEntry {
  id: string
  user_id: string
  couple_id: string
  visibility: 'private' | 'shared'
  title: string | null
  content: string
  created_at: string
}

export interface Milestone {
  id: string
  couple_id: string
  title: string
  date: string
  type: string | null
  note: string | null
}

export interface PushSubscription {
  id: string
  user_id: string
  subscription_json: PushSubscriptionJSON
  created_at: string
}

export interface PushSubscriptionJSON {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

export interface AuthUser {
  id: string
  email: string | null
}
