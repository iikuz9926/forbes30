import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMoodEmoji, getMoodLabel } from '@/lib/utils'
import { createMoodCheckin, getLatestMoodCheckin } from '@/services/mood'
import { Button } from '@/components/ui/button'

interface MoodWidgetProps {
  coupleId: string
  userId: string
  partnerName: string
}

export function MoodWidget({ coupleId, userId, partnerName }: MoodWidgetProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: latestMood } = useQuery({
    queryKey: ['mood', coupleId, userId],
    queryFn: () => getLatestMoodCheckin(coupleId, userId),
  })

  const mutation = useMutation({
    mutationFn: (score: number) => createMoodCheckin(coupleId, userId, score, null),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['mood', coupleId, userId] })
      void queryClient.invalidateQueries({ queryKey: ['moods', coupleId] })
      setIsOpen(false)
      setSelected(null)
    },
  })

  const scores = [1, 2, 3, 4, 5]

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-rose-50 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-stone-800 text-sm" style={{ fontFamily: '"Playfair Display", serif' }}>
          Your mood
        </h3>
        {latestMood ? (
          <span className="text-xs text-stone-400">
            {getMoodEmoji(latestMood.mood_score)} {getMoodLabel(latestMood.mood_score)}
          </span>
        ) : null}
      </div>

      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-full text-left text-sm text-stone-400 py-2 hover:text-rose-500 transition-colors"
        >
          {latestMood
            ? `Feeling ${getMoodLabel(latestMood.mood_score).toLowerCase()} — update?`
            : `How are you feeling today, ${partnerName}?`}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            {scores.map((score) => (
              <button
                key={score}
                onClick={() => setSelected(score)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                  selected === score ? 'bg-rose-100 scale-110' : 'hover:bg-rose-50'
                }`}
              >
                <span className="text-xl">{getMoodEmoji(score)}</span>
                <span className="text-[10px] text-stone-400">{score}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1"
              isLoading={mutation.isPending}
              disabled={!selected}
              onClick={() => {
                if (selected) mutation.mutate(selected)
              }}
            >
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setIsOpen(false); setSelected(null) }}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
