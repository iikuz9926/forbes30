import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, CheckCircle2 } from 'lucide-react'
import { AppLayout } from '@/components/features/app-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { FullPageSpinner } from '@/components/ui/spinner'
import { useAppStore } from '@/hooks/use-app-store'
import { getGoals, createGoal, updateGoalProgress, deleteGoal } from '@/services/goals'
import type { SharedGoal } from '@/types'

export function GoalsPage() {
  const { couple } = useAppStore()
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const queryClient = useQueryClient()

  const coupleId = couple?.id ?? ''

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ['goals', coupleId],
    queryFn: () => getGoals(coupleId),
    enabled: !!coupleId,
  })

  const createMutation = useMutation({
    mutationFn: (goal: Pick<SharedGoal, 'title' | 'description' | 'target_date'>) =>
      createGoal(coupleId, goal),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['goals', coupleId] })
      setIsAdding(false)
      setTitle('')
      setDescription('')
      setTargetDate('')
    },
  })

  const progressMutation = useMutation({
    mutationFn: ({ id, progress }: { id: string; progress: number }) => updateGoalProgress(id, progress),
    onMutate: async ({ id, progress }) => {
      await queryClient.cancelQueries({ queryKey: ['goals', coupleId] })
      const prev = queryClient.getQueryData<SharedGoal[]>(['goals', coupleId])
      queryClient.setQueryData<SharedGoal[]>(['goals', coupleId], (old) =>
        old?.map((g) => (g.id === id ? { ...g, progress } : g)) ?? [],
      )
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['goals', coupleId], ctx.prev)
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ['goals', coupleId] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (goalId: string) => deleteGoal(goalId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['goals', coupleId] }),
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    createMutation.mutate({
      title: title.trim(),
      description: description.trim() || null,
      target_date: targetDate || null,
    })
  }

  const active = goals.filter((g) => !g.completed_at)
  const completed = goals.filter((g) => g.completed_at)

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
            Shared goals 🎯
          </h1>
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus size={16} /> Add goal
          </Button>
        </div>

        {isAdding ? (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow-sm border border-rose-50 p-4 space-y-3">
            <h2 className="font-semibold text-stone-800">New shared goal</h2>
            <Input
              placeholder="e.g. Save up for a trip to Japan together 🇯🇵"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              label="Goal"
            />
            <Textarea
              placeholder="Why does this matter to you both?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              label="Description (optional)"
            />
            <Input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              label="Target date (optional)"
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1" isLoading={createMutation.isPending}>
                Save goal
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        {active.length === 0 && completed.length === 0 ? (
          <Card>
            <CardContent className="text-center py-10">
              <div className="text-4xl mb-3">🎯</div>
              <p className="text-stone-600 font-medium mb-1">No shared goals yet</p>
              <p className="text-stone-400 text-sm">Dream together — what do you both want to achieve?</p>
            </CardContent>
          </Card>
        ) : null}

        {active.length > 0 ? (
          <div className="space-y-3 stagger-1">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">In progress</h2>
            {active.map((goal, i) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                index={i}
                onProgressChange={(p) => progressMutation.mutate({ id: goal.id, progress: p })}
                onDelete={() => deleteMutation.mutate(goal.id)}
              />
            ))}
          </div>
        ) : null}

        {completed.length > 0 ? (
          <div className="space-y-3 stagger-2">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Completed</h2>
            {completed.map((goal, i) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                index={i}
                onProgressChange={(p) => progressMutation.mutate({ id: goal.id, progress: p })}
                onDelete={() => deleteMutation.mutate(goal.id)}
                isCompleted
              />
            ))}
          </div>
        ) : null}
      </div>
    </AppLayout>
  )
}

interface GoalCardProps {
  goal: SharedGoal
  index: number
  onProgressChange: (progress: number) => void
  onDelete: () => void
  isCompleted?: boolean
}

function GoalCard({ goal, index, onProgressChange, onDelete, isCompleted = false }: GoalCardProps) {
  const progressSteps = [0, 25, 50, 75, 100]

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-rose-50 p-4 stagger-${(index % 5) + 1}`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          {isCompleted ? <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" /> : null}
          <div>
            <p className="font-semibold text-stone-800 text-sm">{goal.title}</p>
            {goal.description ? (
              <p className="text-xs text-stone-500 mt-0.5">{goal.description}</p>
            ) : null}
            {goal.target_date ? (
              <p className="text-xs text-stone-400 mt-0.5">
                Target: {new Date(goal.target_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </p>
            ) : null}
          </div>
        </div>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg hover:bg-red-50 text-stone-300 hover:text-red-400 transition-colors flex-shrink-0"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Progress value={goal.progress} className="flex-1" />
          <span className="text-xs font-medium text-stone-500 w-8 text-right">{goal.progress}%</span>
        </div>
        {!isCompleted ? (
          <div className="flex justify-between">
            {progressSteps.map((step) => (
              <button
                key={step}
                onClick={() => onProgressChange(step)}
                className={`text-xs px-2 py-1 rounded-lg transition-colors ${
                  goal.progress >= step
                    ? 'text-rose-600 bg-rose-50 font-medium'
                    : 'text-stone-400 hover:bg-stone-50'
                }`}
              >
                {step}%
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
