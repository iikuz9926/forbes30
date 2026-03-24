import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { AppLayout } from '@/components/features/app-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FullPageSpinner } from '@/components/ui/spinner'
import { useAppStore } from '@/hooks/use-app-store'
import { getMilestones, createMilestone, deleteMilestone } from '@/services/milestones'
import type { Milestone } from '@/types'

const milestoneTypes = [
  { id: 'anniversary', label: 'Anniversary', emoji: '💍' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'first', label: 'First time', emoji: '⭐' },
  { id: 'achievement', label: 'Achievement', emoji: '🏆' },
  { id: 'special', label: 'Special moment', emoji: '✨' },
  { id: 'other', label: 'Other', emoji: '🌹' },
]

function getTypeEmoji(type: string | null): string {
  if (!type) return '🌹'
  return milestoneTypes.find((t) => t.id === type)?.emoji ?? '🌹'
}

export function MilestonesPage() {
  const { couple } = useAppStore()
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [type, setType] = useState<string>('special')
  const [note, setNote] = useState('')
  const queryClient = useQueryClient()

  const coupleId = couple?.id ?? ''

  const { data: milestones = [], isLoading } = useQuery({
    queryKey: ['milestones', coupleId],
    queryFn: () => getMilestones(coupleId),
    enabled: !!coupleId,
  })

  const createMutation = useMutation({
    mutationFn: (milestone: Pick<Milestone, 'title' | 'date' | 'type' | 'note'>) =>
      createMilestone(coupleId, milestone),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['milestones', coupleId] })
      setIsAdding(false)
      setTitle('')
      setDate('')
      setType('special')
      setNote('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMilestone(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['milestones', coupleId] }),
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date) return
    createMutation.mutate({
      title: title.trim(),
      date,
      type,
      note: note.trim() || null,
    })
  }

  if (isLoading) return <FullPageSpinner />

  return (
    <AppLayout>
      <div
        className="flex flex-col gap-4 px-4 page-enter"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 20px)', paddingBottom: '16px' }}
      >
        <div className="flex items-center justify-between">
          <h1
            className="text-2xl font-bold text-stone-900"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Milestones 🏆
          </h1>
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus size={16} /> Add
          </Button>
        </div>

        {isAdding ? (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow-sm border border-rose-50 p-4 space-y-3">
            <h2 className="font-semibold text-stone-800">New milestone</h2>
            <Input
              placeholder="e.g. Our first trip abroad together"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              label="What happened?"
            />
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              label="When?"
            />
            <div>
              <p className="text-sm font-medium text-stone-700 mb-2">Type</p>
              <div className="flex flex-wrap gap-2">
                {milestoneTypes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors border ${
                      type === t.id
                        ? 'border-rose-300 bg-rose-50 text-rose-700'
                        : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                    }`}
                  >
                    {t.emoji} {t.label}
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              placeholder="A note to remember this moment..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              label="Note (optional)"
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1" isLoading={createMutation.isPending}>
                Save milestone
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        {milestones.length === 0 ? (
          <Card>
            <CardContent className="text-center py-10">
              <div className="text-4xl mb-3">🏆</div>
              <p className="text-stone-600 font-medium mb-1">No milestones yet</p>
              <p className="text-stone-400 text-sm">Every love story has chapters — start writing yours.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-rose-100" />
            <div className="space-y-4">
              {milestones.map((milestone, i) => (
                <MilestoneCard
                  key={milestone.id}
                  milestone={milestone}
                  index={i}
                  onDelete={() => deleteMutation.mutate(milestone.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

interface MilestoneCardProps {
  milestone: Milestone
  index: number
  onDelete: () => void
}

function MilestoneCard({ milestone, index, onDelete }: MilestoneCardProps) {
  const formattedDate = new Date(milestone.date + 'T12:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className={`flex items-start gap-4 stagger-${(index % 5) + 1}`}>
      {/* Timeline dot */}
      <div className="w-16 flex-shrink-0 flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-rose-100 border-2 border-rose-200 flex items-center justify-center text-sm z-10">
          {getTypeEmoji(milestone.type)}
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-rose-50 p-4 mb-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="font-semibold text-stone-800 text-sm">{milestone.title}</p>
            <p className="text-xs text-stone-400 mt-0.5">{formattedDate}</p>
            {milestone.note ? (
              <p className="text-xs text-stone-500 mt-2 italic">{milestone.note}</p>
            ) : null}
          </div>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-red-50 text-stone-300 hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
