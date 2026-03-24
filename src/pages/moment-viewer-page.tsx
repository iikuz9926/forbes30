import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { ArrowLeft, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FullPageSpinner } from '@/components/ui/spinner'
import { getMoment, markMomentOpened } from '@/services/moments'
import { getProfileById } from '@/services/profiles'
import { getFeelingById } from '@/lib/feelings'
import { formatRelativeTime } from '@/lib/utils'
import { useAppStore } from '@/hooks/use-app-store'

export function MomentViewerPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { profile } = useAppStore()

  const { data: moment, isLoading } = useQuery({
    queryKey: ['moment', id],
    queryFn: () => getMoment(id!),
    enabled: !!id,
  })

  const { data: sender } = useQuery({
    queryKey: ['profile', moment?.sender_id],
    queryFn: () => getProfileById(moment!.sender_id),
    enabled: !!moment?.sender_id,
  })

  const markSeen = useMutation({
    mutationFn: () => markMomentOpened(id!),
  })

  const feeling = moment ? getFeelingById(moment.feeling_id) : undefined
  const isMyMoment = moment?.sender_id !== profile?.id

  if (isLoading) return <FullPageSpinner />

  if (!moment || !feeling) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="text-center">
          <p className="text-stone-400">Feeling not found</p>
          <button onClick={() => navigate(-1)} className="text-rose-500 text-sm mt-2">Go back</button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${feeling.gradient} flex flex-col page-enter`}
      style={{
        paddingTop: 'max(env(safe-area-inset-top), 20px)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 20px)',
      }}
    >
      {/* Back button */}
      <div className="flex items-center px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-white/30 backdrop-blur-sm hover:bg-white/50 transition-colors"
        >
          <ArrowLeft size={20} className="text-stone-700" />
        </button>
      </div>

      {/* Centered content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="text-9xl mb-6 pulse-gentle">{feeling.emoji}</div>

        <h1
          className="text-4xl font-bold text-stone-800 mb-4 leading-tight"
          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
        >
          {feeling.label}
        </h1>

        {moment.message_text ? (
          <p className="text-stone-700 text-lg leading-relaxed max-w-xs mb-6 italic">
            &ldquo;{moment.message_text}&rdquo;
          </p>
        ) : null}
      </div>

      {/* Bottom info */}
      <div className="px-6 pb-4 space-y-4">
        <div className="bg-white/40 backdrop-blur-sm rounded-2xl p-4 text-center">
          <p className="text-stone-700 text-sm font-medium">
            From {sender?.display_name ?? '…'} with love
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <Clock size={12} className="text-stone-500" />
            <p className="text-stone-500 text-xs">{formatRelativeTime(moment.sent_at)}</p>
          </div>
        </div>

        {isMyMoment && !moment.opened_at ? (
          <Button
            size="lg"
            className="w-full"
            onClick={() => markSeen.mutate()}
            isLoading={markSeen.isPending}
          >
            Mark as seen ❤️
          </Button>
        ) : moment.opened_at ? (
          <p className="text-center text-stone-600 text-xs">
            Seen {formatRelativeTime(moment.opened_at)}
          </p>
        ) : null}
      </div>
    </div>
  )
}
