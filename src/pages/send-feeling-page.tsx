import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAppStore } from '@/hooks/use-app-store'
import { sendMoment } from '@/services/moments'
import { sendPushNotification } from '@/services/push'
import { FEELINGS, type FeelingId } from '@/lib/feelings'
import { cn } from '@/lib/utils'

export function SendFeelingPage() {
  const navigate = useNavigate()
  const { profile, couple, partnerProfile } = useAppStore()
  const [selectedId, setSelectedId] = useState<FeelingId | null>(null)
  const [note, setNote] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isDone, setIsDone] = useState(false)

  const selectedFeeling = FEELINGS.find((f) => f.id === selectedId)

  const handleSelect = (id: FeelingId) => {
    setSelectedId(id)
    const feeling = FEELINGS.find((f) => f.id === id)
    if (feeling) setNote(feeling.defaultNote)
  }

  const handleSend = async () => {
    if (!selectedFeeling || !profile || !couple || !partnerProfile) return
    setIsLoading(true)

    try {
      const moment = await sendMoment(couple.id, profile.id, selectedFeeling.id, note.trim() || null)

      await sendPushNotification({
        recipient_user_id: partnerProfile.user_id,
        title: `${profile.display_name} sent you a feeling`,
        body: note.trim() || selectedFeeling.defaultNote,
        url: `/moments/${moment.id}`,
        feeling_id: selectedFeeling.id,
      })

      setIsDone(true)
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch {
      setIsLoading(false)
    }
  }

  if (isDone) {
    return (
      <div
        className={`min-h-screen bg-gradient-to-br ${selectedFeeling?.gradient ?? 'from-rose-200 to-pink-300'} flex flex-col items-center justify-center gap-6 page-enter`}
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="bounce-in text-center">
          <div className="text-8xl mb-4">{selectedFeeling?.emoji}</div>
          <p className="text-2xl font-bold text-white drop-shadow-sm" style={{ fontFamily: '"Playfair Display", serif' }}>
            Feeling sent ❤️
          </p>
          <p className="text-white/80 text-sm mt-2">
            {partnerProfile?.display_name} will feel it any moment now
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-cream flex flex-col page-enter"
      style={{
        paddingTop: 'max(env(safe-area-inset-top), 20px)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 16px)',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-rose-50 transition-colors">
          <ArrowLeft size={20} className="text-stone-600" />
        </button>
        <h1
          className="text-xl font-bold text-stone-900"
          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
        >
          How are you feeling?
        </h1>
      </div>

      {/* Feelings grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="grid grid-cols-2 gap-3 mb-5">
          {FEELINGS.map((feeling) => (
            <button
              key={feeling.id}
              onClick={() => handleSelect(feeling.id)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all duration-150 active:scale-95',
                `bg-gradient-to-br ${feeling.gradient}`,
                selectedId === feeling.id
                  ? 'ring-2 ring-rose-500 ring-offset-2 scale-105 shadow-md'
                  : 'shadow-sm hover:scale-102',
              )}
            >
              <span className="text-4xl">{feeling.emoji}</span>
              <span className="text-xs font-semibold text-stone-700 text-center leading-tight">
                {feeling.label}
              </span>
            </button>
          ))}
        </div>

        {/* Note field */}
        {selectedFeeling ? (
          <div className="space-y-4 animate-[fadeSlideUp_0.3s_ease-out]">
            <div>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a personal note... (optional)"
                rows={3}
                maxLength={80}
                className="resize-none"
              />
              <div className="flex justify-end mt-1">
                <span className={cn('text-xs', note.length >= 70 ? 'text-rose-500' : 'text-stone-400')}>
                  {note.length}/80
                </span>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full"
              isLoading={isLoading}
              onClick={handleSend}
            >
              <Send size={16} />
              Send to {partnerProfile?.display_name ?? 'your partner'} ❤️
            </Button>
          </div>
        ) : (
          <p className="text-center text-stone-400 text-sm">Tap a feeling to select it</p>
        )}
      </div>
    </div>
  )
}
