import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, MapPin, Calendar } from 'lucide-react'
import { AppLayout } from '@/components/features/app-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FullPageSpinner } from '@/components/ui/spinner'
import { useAppStore } from '@/hooks/use-app-store'
import { getDatePlans, createDatePlan, deleteDatePlan } from '@/services/dates'
import type { DatePlan } from '@/types'

export function DatesPage() {
  const { couple, profile } = useAppStore()
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dateTime, setDateTime] = useState('')
  const [location, setLocation] = useState('')
  const queryClient = useQueryClient()

  const coupleId = couple?.id ?? ''

  const { data: dates = [], isLoading } = useQuery({
    queryKey: ['dates', coupleId],
    queryFn: () => getDatePlans(coupleId),
    enabled: !!coupleId,
  })

  const createMutation = useMutation({
    mutationFn: (plan: Pick<DatePlan, 'title' | 'description' | 'date_time' | 'location'>) =>
      createDatePlan(coupleId, profile!.id, plan),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dates', coupleId] })
      setIsAdding(false)
      setTitle('')
      setDescription('')
      setDateTime('')
      setLocation('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (planId: string) => deleteDatePlan(planId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['dates', coupleId] }),
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !profile) return
    createMutation.mutate({
      title: title.trim(),
      description: description.trim() || null,
      date_time: dateTime || null,
      location: location.trim() || null,
    })
  }

  const upcoming = dates.filter((d) => !d.date_time || new Date(d.date_time) >= new Date())
  const past = dates.filter((d) => d.date_time && new Date(d.date_time) < new Date())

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
            Date planner 📅
          </h1>
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus size={16} /> Add date
          </Button>
        </div>

        {isAdding ? (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow-sm border border-rose-50 p-4 space-y-3">
            <h2 className="font-semibold text-stone-800">New date night</h2>
            <Input
              placeholder="e.g. Dinner at that Italian place we loved"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              label="What are you planning?"
            />
            <Input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              label="When?"
            />
            <Input
              placeholder="e.g. Osteria Via Stato, Chicago"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              label="Where? (optional)"
            />
            <Textarea
              placeholder="Any extra details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              label="Notes (optional)"
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1" isLoading={createMutation.isPending}>
                Save date
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        {upcoming.length === 0 && past.length === 0 ? (
          <Card>
            <CardContent className="text-center py-10">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-stone-600 font-medium mb-1">No date nights planned yet</p>
              <p className="text-stone-400 text-sm">Plan something special — you both deserve it.</p>
            </CardContent>
          </Card>
        ) : null}

        {upcoming.length > 0 ? (
          <div className="space-y-2 stagger-1">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Upcoming</h2>
            {upcoming.map((date, i) => (
              <DateCard key={date.id} date={date} index={i} onDelete={() => deleteMutation.mutate(date.id)} />
            ))}
          </div>
        ) : null}

        {past.length > 0 ? (
          <div className="space-y-2 stagger-2">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Past dates</h2>
            {past.map((date, i) => (
              <DateCard key={date.id} date={date} index={i} onDelete={() => deleteMutation.mutate(date.id)} isPast />
            ))}
          </div>
        ) : null}
      </div>
    </AppLayout>
  )
}

interface DateCardProps {
  date: DatePlan
  index: number
  onDelete: () => void
  isPast?: boolean
}

function DateCard({ date, index, onDelete, isPast = false }: DateCardProps) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-rose-50 p-4 stagger-${(index % 5) + 1} ${isPast ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-stone-800 text-sm">{date.title}</p>
          {date.date_time ? (
            <div className="flex items-center gap-1 mt-1">
              <Calendar size={12} className="text-stone-400" />
              <p className="text-xs text-stone-400">
                {new Date(date.date_time).toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          ) : null}
          {date.location ? (
            <div className="flex items-center gap-1 mt-0.5">
              <MapPin size={12} className="text-stone-400" />
              <p className="text-xs text-stone-400">{date.location}</p>
            </div>
          ) : null}
          {date.description ? (
            <p className="text-xs text-stone-500 mt-1">{date.description}</p>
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
  )
}
