import { useState } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isStandaloneMode } from '@/lib/utils'
import { subscribeToPush } from '@/services/push'

interface PushPromptProps {
  userId: string
  profileId: string
  onDismiss: () => void
}

export function PushPrompt({ userId, profileId, onDismiss }: PushPromptProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isDone, setIsDone] = useState(false)

  if (!isStandaloneMode()) {
    return (
      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-center">
        <p className="text-sm text-stone-600">
          🏠 Add BeClose to your Home Screen to enable feeling notifications.
        </p>
      </div>
    )
  }

  if (isDone) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center">
        <p className="text-sm text-emerald-700">✓ Notifications enabled! You&apos;ll feel every moment.</p>
      </div>
    )
  }

  const handleEnable = async () => {
    setIsLoading(true)
    try {
      const ok = await subscribeToPush(userId, profileId)
      if (ok) setIsDone(true)
      else onDismiss()
    } catch {
      onDismiss()
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white border border-rose-100 rounded-2xl p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-rose-100 rounded-xl flex-shrink-0">
          <Bell size={16} className="text-rose-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-stone-800 text-sm">Enable feeling notifications</p>
          <p className="text-stone-500 text-xs mt-0.5">Know the moment your partner sends you a feeling.</p>
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <Button size="sm" className="flex-1" isLoading={isLoading} onClick={handleEnable}>
          Enable
        </Button>
        <Button size="sm" variant="ghost" onClick={onDismiss}>
          Later
        </Button>
      </div>
    </div>
  )
}
