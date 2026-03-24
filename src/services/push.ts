import { supabase } from '@/lib/supabase'

const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

function urlBase64ToUint8Array(base64String: string): string {
  // Return the base64url string directly — browsers accept it as applicationServerKey
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  return base64String + padding
}

export async function subscribeToPush(_userId: string, profileId: string): Promise<boolean> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return false
  }
  if (!vapidPublicKey) {
    return false
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return false

  const registration = await navigator.serviceWorker.ready
  const existing = await registration.pushManager.getSubscription()
  const subscription = existing ?? (await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
  }))

  const subscriptionJson = subscription.toJSON() as {
    endpoint: string
    keys?: { p256dh?: string; auth?: string }
  }

  const { error } = await supabase.from('push_subscriptions').upsert({
    user_id: profileId,
    subscription_json: subscriptionJson,
  })
  if (error) throw error
  return true
}

export async function sendPushNotification(payload: {
  recipient_user_id: string
  title: string
  body: string
  url: string
  feeling_id?: string
}): Promise<void> {
  const { error } = await supabase.functions.invoke('send-push', { body: payload })
  if (error) throw error
}
