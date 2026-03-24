import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Lock, Globe, Trash2 } from 'lucide-react'
import { AppLayout } from '@/components/features/app-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { FullPageSpinner } from '@/components/ui/spinner'
import { useAppStore } from '@/hooks/use-app-store'
import { getJournalEntries, createJournalEntry, deleteJournalEntry } from '@/services/journal'
import { formatRelativeTime, sanitizeText } from '@/lib/utils'
import type { JournalEntry } from '@/types'

export function JournalPage() {
  const { couple, profile } = useAppStore()
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [visibility, setVisibility] = useState<'private' | 'shared'>('private')
  const queryClient = useQueryClient()

  const coupleId = couple?.id ?? ''
  const myId = profile?.id ?? ''

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['journal', coupleId, myId],
    queryFn: () => getJournalEntries(coupleId, myId),
    enabled: !!coupleId && !!myId,
  })

  const createMutation = useMutation({
    mutationFn: (entry: Pick<JournalEntry, 'title' | 'content' | 'visibility'>) =>
      createJournalEntry(coupleId, myId, entry),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['journal', coupleId, myId] })
      setIsAdding(false)
      setTitle('')
      setContent('')
      setVisibility('private')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (entryId: string) => deleteJournalEntry(entryId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['journal', coupleId, myId] }),
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    createMutation.mutate({
      title: title.trim() || null,
      content: sanitizeText(content),
      visibility,
    })
  }

  const myEntries = entries.filter((e) => e.user_id === myId)
  const sharedByPartner = entries.filter((e) => e.user_id !== myId && e.visibility === 'shared')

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
            Journal 📖
          </h1>
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus size={16} /> New entry
          </Button>
        </div>

        {isAdding ? (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow-sm border border-rose-50 p-4 space-y-3">
            <h2 className="font-semibold text-stone-800">New journal entry</h2>
            <Input
              placeholder="Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              label="Title"
            />
            <Textarea
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              required
              label="Your thoughts"
            />
            <div>
              <p className="text-sm font-medium text-stone-700 mb-2">Visibility</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setVisibility('private')}
                  className={`flex items-center gap-2 flex-1 px-3 py-2 rounded-xl border text-sm transition-colors ${
                    visibility === 'private'
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                  }`}
                >
                  <Lock size={14} /> Private
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('shared')}
                  className={`flex items-center gap-2 flex-1 px-3 py-2 rounded-xl border text-sm transition-colors ${
                    visibility === 'shared'
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                  }`}
                >
                  <Globe size={14} /> Share with partner
                </button>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1" isLoading={createMutation.isPending}>
                Save entry
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        {entries.length === 0 ? (
          <Card>
            <CardContent className="text-center py-10">
              <div className="text-4xl mb-3">📖</div>
              <p className="text-stone-600 font-medium mb-1">Your journal is empty</p>
              <p className="text-stone-400 text-sm">Write your first entry — private or shared with your partner.</p>
            </CardContent>
          </Card>
        ) : null}

        {myEntries.length > 0 ? (
          <div className="space-y-3 stagger-1">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">My entries</h2>
            {myEntries.map((entry, i) => (
              <JournalCard
                key={entry.id}
                entry={entry}
                index={i}
                canDelete
                onDelete={() => deleteMutation.mutate(entry.id)}
              />
            ))}
          </div>
        ) : null}

        {sharedByPartner.length > 0 ? (
          <div className="space-y-3 stagger-2">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Shared by partner</h2>
            {sharedByPartner.map((entry, i) => (
              <JournalCard key={entry.id} entry={entry} index={i} />
            ))}
          </div>
        ) : null}
      </div>
    </AppLayout>
  )
}

interface JournalCardProps {
  entry: JournalEntry
  index: number
  canDelete?: boolean
  onDelete?: () => void
}

function JournalCard({ entry, index, canDelete = false, onDelete }: JournalCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const isLong = entry.content.length > 120

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-rose-50 p-4 stagger-${(index % 5) + 1}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          {entry.visibility === 'private' ? (
            <Lock size={12} className="text-stone-400 flex-shrink-0" />
          ) : (
            <Globe size={12} className="text-rose-400 flex-shrink-0" />
          )}
          {entry.title ? (
            <p className="font-semibold text-stone-800 text-sm">{entry.title}</p>
          ) : (
            <Badge variant={entry.visibility === 'private' ? 'default' : 'info'}>
              {entry.visibility === 'private' ? 'Private' : 'Shared'}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className="text-xs text-stone-400">{formatRelativeTime(entry.created_at)}</span>
          {canDelete && onDelete ? (
            <button
              onClick={onDelete}
              className="p-1.5 rounded-lg hover:bg-red-50 text-stone-300 hover:text-red-400 transition-colors"
            >
              <Trash2 size={12} />
            </button>
          ) : null}
        </div>
      </div>
      <p className="text-stone-600 text-sm leading-relaxed">
        {isLong && !isExpanded ? `${entry.content.slice(0, 120)}…` : entry.content}
      </p>
      {isLong ? (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-rose-500 text-xs mt-1 hover:underline"
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  )
}
