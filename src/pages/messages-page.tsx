import { useState, useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { FullPageSpinner } from '@/components/ui/spinner'
import { useAppStore } from '@/hooks/use-app-store'
import { getMessages, sendMessage, subscribeToMessages, markMessagesRead } from '@/services/messages'
import type { Message } from '@/types'
import { formatRelativeTime, sanitizeText } from '@/lib/utils'

export function MessagesPage() {
  const navigate = useNavigate()
  const { couple, profile, partnerProfile } = useAppStore()
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()

  const coupleId = couple?.id ?? ''
  const myId = profile?.id ?? ''

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages', coupleId],
    queryFn: () => getMessages(coupleId),
    enabled: !!coupleId,
  })

  // Mark messages as read
  useEffect(() => {
    if (coupleId && myId) {
      void markMessagesRead(coupleId, myId)
    }
  }, [coupleId, myId, messages.length])

  // Realtime subscription
  useEffect(() => {
    if (!coupleId) return
    const channel = subscribeToMessages(coupleId, (msg) => {
      queryClient.setQueryData<Message[]>(['messages', coupleId], (old) => {
        if (!old) return [msg]
        const exists = old.some((m) => m.id === msg.id)
        return exists ? old : [...old, msg]
      })
    })
    return () => { void channel.unsubscribe() }
  }, [coupleId, queryClient])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = sanitizeText(input)
    if (!text || !couple || !profile) return
    setIsSending(true)
    setInput('')

    try {
      const msg = await sendMessage(couple.id, profile.id, text)
      queryClient.setQueryData<Message[]>(['messages', coupleId], (old) => [...(old ?? []), msg])
    } catch {
      setInput(text)
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading) return <FullPageSpinner />

  return (
    <div
      className="fixed inset-0 max-w-lg mx-auto bg-cream flex flex-col page-enter"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Header */}
      <div
        className="bg-white border-b border-rose-50 px-4 py-3 flex items-center gap-3"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 16px)' }}
      >
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-rose-50">
          <ArrowLeft size={20} className="text-stone-600" />
        </button>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center font-semibold text-rose-700 text-sm">
            {partnerProfile?.display_name.charAt(0) ?? '?'}
          </div>
          <div>
            <p className="font-semibold text-stone-800 text-sm" style={{ fontFamily: '"Playfair Display", serif' }}>
              {partnerProfile?.display_name ?? 'Your partner'}
            </p>
            <p className="text-xs text-stone-400">Connected ❤️</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-stone-600 font-medium mb-1">Start the conversation</p>
            <p className="text-stone-400 text-sm">
              {partnerProfile?.display_name ?? 'Your partner'} is waiting to hear from you.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === myId
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMine
                      ? 'bg-rose-500 text-white rounded-br-md'
                      : 'bg-white text-stone-800 shadow-sm border border-rose-50 rounded-bl-md'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMine ? 'text-rose-200 text-right' : 'text-stone-400'}`}>
                    {formatRelativeTime(msg.created_at)}
                    {isMine && msg.read_at ? ' · seen' : ''}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-rose-50 px-4 py-3">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${partnerProfile?.display_name ?? 'your partner'}…`}
            className="flex-1 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-100 text-stone-800 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="w-10 h-10 rounded-full bg-rose-500 hover:bg-rose-600 disabled:opacity-40 flex items-center justify-center transition-colors active:scale-95"
          >
            <Send size={16} className="text-white" />
          </button>
        </form>
      </div>
    </div>
  )
}
