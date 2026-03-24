import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/hooks/use-app-store'
import { joinCoupleByCode, createCouple } from '@/services/couples'
import { getProfileById } from '@/services/profiles'
import { cn } from '@/lib/utils'

export function InvitePage() {
  const navigate = useNavigate()
  const { profile, couple, setCouple, setPartnerProfile } = useAppStore()
  const [tab, setTab] = useState<'share' | 'join'>('share')
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const myCode = couple?.invite_code ?? ''

  const handleCopyCode = async () => {
    if (!myCode) return
    try {
      await navigator.clipboard.writeText(myCode)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch {
      setIsCopied(false)
    }
  }

  const handleCopyLink = async () => {
    const link = `${window.location.origin}/invite?code=${myCode}`
    try {
      await navigator.clipboard.writeText(link)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch {
      setIsCopied(false)
    }
  }

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setError(null)
    setIsLoading(true)

    try {
      let targetCouple = couple
      if (!targetCouple) {
        targetCouple = await createCouple(profile.id)
      }
      const joined = await joinCoupleByCode(code, profile.id)
      setCouple(joined)

      const partnerId = joined.partner_a_id === profile.id ? joined.partner_b_id : joined.partner_a_id
      if (partnerId) {
        const partnerData = await getProfileById(partnerId)
        setPartnerProfile(partnerData)
      }

      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid code. Please check and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!profile) return null

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-rose-50 to-white flex flex-col page-enter"
      style={{
        paddingTop: 'max(env(safe-area-inset-top), 20px)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 20px)',
      }}
    >
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 max-w-sm mx-auto w-full">
        {/* Title */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">💑</div>
          <h1
            className="text-3xl font-bold text-stone-900 mb-2"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Connect with your partner
          </h1>
          <p className="text-stone-500 text-sm">Share your code or enter theirs to get connected.</p>
        </div>

        {/* Tabs */}
        <div className="flex w-full rounded-xl bg-rose-50 p-1 mb-6">
          <button
            onClick={() => setTab('share')}
            className={cn(
              'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
              tab === 'share' ? 'bg-white text-rose-700 shadow-sm' : 'text-stone-500',
            )}
          >
            Invite partner
          </button>
          <button
            onClick={() => setTab('join')}
            className={cn(
              'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
              tab === 'join' ? 'bg-white text-rose-700 shadow-sm' : 'text-stone-500',
            )}
          >
            Enter a code
          </button>
        </div>

        {tab === 'share' ? (
          <div className="w-full space-y-4">
            <div className="bg-white rounded-2xl border border-rose-100 shadow-sm p-6 text-center">
              <p className="text-sm text-stone-500 mb-3">Your invite code</p>
              <div className="text-4xl font-bold tracking-[0.2em] text-rose-700 mb-4" style={{ fontFamily: 'monospace' }}>
                {myCode || '------'}
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" className="flex-1" onClick={handleCopyCode}>
                  {isCopied ? <Check size={16} /> : <Copy size={16} />}
                  {isCopied ? 'Copied!' : 'Copy code'}
                </Button>
                <Button variant="outline" size="sm" className="flex-1" onClick={handleCopyLink}>
                  Copy link
                </Button>
              </div>
            </div>
            <p className="text-xs text-stone-400 text-center">
              Share this code with your partner — they&apos;ll enter it in the app to connect with you.
            </p>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="w-full space-y-4">
            <Input
              label="Partner's invite code"
              id="code"
              placeholder="e.g. ABC123"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              required
              className="text-center text-xl tracking-widest font-bold uppercase"
            />
            {error ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
                {error}
              </div>
            ) : null}
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Connect with partner ❤️
            </Button>
          </form>
        )}

        {couple?.partner_b_id ? (
          <div className="mt-6 text-center">
            <p className="text-sm text-stone-400 mb-2">Already paired</p>
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>
              Go to dashboard
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
