import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, LogOut, Copy, Check, ExternalLink } from 'lucide-react'
import { AppLayout } from '@/components/features/app-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/hooks/use-app-store'
import { updateProfile, markShortcutSetupComplete } from '@/services/profiles'
import { signOut } from '@/services/auth'
import { cn } from '@/lib/utils'

export function SettingsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'wallpaper' ? 'wallpaper' : 'profile'
  const [activeTab, setActiveTab] = useState<'profile' | 'couple' | 'wallpaper'>(initialTab)

  return (
    <AppLayout>
      <div
        className="flex flex-col page-enter"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 20px)', paddingBottom: '16px' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-rose-50 transition-colors">
            <ArrowLeft size={20} className="text-stone-600" />
          </button>
          <h1
            className="text-xl font-bold text-stone-900"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Settings
          </h1>
        </div>

        {/* Tabs */}
        <div className="flex px-4 gap-1 mb-4 overflow-x-auto pb-1">
          {(['profile', 'couple', 'wallpaper'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap',
                activeTab === tab ? 'bg-rose-100 text-rose-700' : 'text-stone-500 hover:bg-stone-100',
              )}
            >
              {tab === 'profile' ? 'Profile' : tab === 'couple' ? 'Couple' : '✨ Wallpaper'}
            </button>
          ))}
        </div>

        <div className="px-4">
          {activeTab === 'profile' ? <ProfileTab /> : null}
          {activeTab === 'couple' ? <CoupleTab /> : null}
          {activeTab === 'wallpaper' ? <WallpaperSetupTab /> : null}
        </div>
      </div>
    </AppLayout>
  )
}

function ProfileTab() {
  const { profile, setProfile } = useAppStore()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [loveLanguage, setLoveLanguage] = useState(profile?.love_language ?? '')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const loveLanguages = ['Words of affirmation', 'Acts of service', 'Receiving gifts', 'Quality time', 'Physical touch']

  const handleSave = async () => {
    if (!profile) return
    setIsLoading(true)
    try {
      const updated = await updateProfile(profile.user_id, {
        display_name: displayName.trim() || profile.display_name,
        love_language: loveLanguage || null,
      })
      setProfile(updated)
      setIsSaved(true)
      setTimeout(() => setIsSaved(false), 2000)
    } catch {
      //
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center text-2xl font-bold text-rose-700 mx-auto mb-3">
          {profile?.display_name.charAt(0).toUpperCase()}
        </div>
        <p className="font-semibold text-stone-800" style={{ fontFamily: '"Playfair Display", serif' }}>
          {profile?.display_name}
        </p>
        <p className="text-xs text-stone-400 mt-0.5">{profile?.user_id}</p>
      </div>

      <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-4 space-y-4">
        <Input
          label="Display name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <div>
          <p className="text-sm font-medium text-stone-700 mb-2">Love language</p>
          <div className="space-y-2">
            {loveLanguages.map((ll) => (
              <button
                key={ll}
                onClick={() => setLoveLanguage(ll)}
                className={cn(
                  'w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors',
                  loveLanguage === ll
                    ? 'border-rose-300 bg-rose-50 text-rose-700 font-medium'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50',
                )}
              >
                {ll}
              </button>
            ))}
          </div>
        </div>
        <Button size="sm" className="w-full" isLoading={isLoading} onClick={handleSave}>
          {isSaved ? '✓ Saved' : 'Save changes'}
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-4">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 text-red-500 hover:text-red-600 transition-colors"
        >
          <LogOut size={18} />
          <span className="font-medium text-sm">Sign out</span>
        </button>
      </div>
    </div>
  )
}

function CoupleTab() {
  const { couple, partnerProfile } = useAppStore()
  const [isCopied, setIsCopied] = useState(false)

  const handleCopy = async () => {
    if (!couple?.invite_code) return
    await navigator.clipboard.writeText(couple.invite_code)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      {partnerProfile ? (
        <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-4">
          <p className="text-xs text-stone-400 uppercase tracking-wide mb-3">Connected with</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-lg font-bold text-rose-700">
              {partnerProfile.display_name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-stone-800">{partnerProfile.display_name}</p>
              {partnerProfile.love_language ? (
                <p className="text-xs text-stone-400">Love language: {partnerProfile.love_language}</p>
              ) : null}
            </div>
            <div className="ml-auto text-xl">❤️</div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-4 text-center">
          <p className="text-stone-500 text-sm">Not yet paired with a partner.</p>
          <Button size="sm" className="mt-3" onClick={() => window.location.href = '/invite'}>
            Invite partner
          </Button>
        </div>
      )}

      {couple?.anniversary_date ? (
        <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-4">
          <p className="text-xs text-stone-400 uppercase tracking-wide mb-1">Anniversary</p>
          <p className="font-medium text-stone-800">
            {new Date(couple.anniversary_date + 'T12:00:00').toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
      ) : null}

      {couple?.invite_code ? (
        <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-4">
          <p className="text-xs text-stone-400 uppercase tracking-wide mb-2">Your invite code</p>
          <div className="flex items-center gap-3">
            <p className="text-2xl font-bold tracking-widest text-rose-700 font-mono flex-1">
              {couple.invite_code}
            </p>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-medium hover:bg-rose-100 transition-colors"
            >
              {isCopied ? <Check size={14} /> : <Copy size={14} />}
              {isCopied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function WallpaperSetupTab() {
  const { profile, setProfile } = useAppStore()
  const [step, setStep] = useState(0)

  const handleComplete = async () => {
    if (!profile) return
    await markShortcutSetupComplete(profile.user_id)
    setProfile({ ...profile, shortcut_setup_complete: true })
    setStep(3)
  }

  const steps = [
    <ShortcutStep1 key="1" onNext={() => setStep(1)} />,
    <ShortcutStep2 key="2" onNext={() => setStep(2)} onBack={() => setStep(0)} />,
    <ShortcutStep3 key="3" onComplete={handleComplete} onSkip={handleComplete} />,
    <ShortcutDone key="done" />,
  ]

  return (
    <div className="space-y-4">
      {/* Progress dots */}
      {step < 3 ? (
        <div className="flex justify-center gap-2 mb-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                i === step ? 'bg-rose-500 w-4' : i < step ? 'bg-rose-300' : 'bg-stone-200',
              )}
            />
          ))}
        </div>
      ) : null}
      {steps[step]}
    </div>
  )
}

function ShortcutStep1({ onNext }: { onNext: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-6 text-center space-y-4">
      <div className="text-6xl">📱</div>
      <h2 className="text-xl font-bold text-stone-900" style={{ fontFamily: '"Playfair Display", serif' }}>
        First, get the shortcut
      </h2>
      <p className="text-stone-500 text-sm leading-relaxed">
        This shortcut holds all your feeling wallpapers — one for each mood. Tap below and it&apos;ll open directly
        in your Shortcuts app.
      </p>
      <a
        href="https://www.icloud.com/shortcuts/PLACEHOLDER"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium text-sm transition-colors"
      >
        <ExternalLink size={16} /> Add to Shortcuts →
      </a>
      <button onClick={onNext} className="text-rose-500 text-sm hover:underline flex items-center justify-center gap-1 w-full">
        I already have it <ChevronRight size={14} />
      </button>
    </div>
  )
}

function ShortcutStep2({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const automationSteps = [
    'Open Shortcuts → tap "Automation" at the bottom',
    'Tap "+" → "Create Personal Automation"',
    'Choose trigger: "Notification" → select "BeClose"',
    'Add action: "Run Shortcut" → choose "BeCloseFeeling"',
    'Turn OFF "Ask Before Running" ← this is the magic step',
    'Tap Done ✓',
  ]

  return (
    <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-6 space-y-4">
      <div className="text-center">
        <div className="text-6xl mb-3">⚡</div>
        <h2 className="text-xl font-bold text-stone-900" style={{ fontFamily: '"Playfair Display", serif' }}>
          Now make it automatic
        </h2>
        <p className="text-stone-500 text-sm mt-2">
          This tells your phone to swap the wallpaper the moment a feeling arrives.
        </p>
      </div>

      <div className="space-y-3">
        {automationSteps.map((s, i) => (
          <div key={i} className="flex items-start gap-3">
            <div
              className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5',
                i === 4 ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-700',
              )}
            >
              {i + 1}
            </div>
            <p className={cn('text-sm leading-relaxed', i === 4 ? 'text-rose-700 font-semibold' : 'text-stone-600')}>
              {s}
            </p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>
        <Button size="sm" className="flex-1" onClick={onNext}>
          Done, what&apos;s next?
        </Button>
      </div>
    </div>
  )
}

function ShortcutStep3({ onComplete, onSkip }: { onComplete: () => void; onSkip: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-rose-50 shadow-sm p-6 text-center space-y-4">
      <div className="text-6xl bounce-in">💫</div>
      <h2 className="text-xl font-bold text-stone-900" style={{ fontFamily: '"Playfair Display", serif' }}>
        You&apos;re all set 💫
      </h2>
      <p className="text-stone-500 text-sm leading-relaxed">
        When Evgenii sends you a feeling, your wallpaper will change automatically — before you even unlock your phone.
      </p>
      <Button size="lg" className="w-full" onClick={onComplete}>
        Send your first feeling →
      </Button>
      <button onClick={onSkip} className="text-stone-400 text-xs hover:text-stone-600 transition-colors">
        Skip for now
      </button>
    </div>
  )
}

function ShortcutDone() {
  const navigate = useNavigate()
  return (
    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-center">
      <div className="text-4xl mb-3">✓</div>
      <p className="text-emerald-800 font-semibold">Wallpaper moments are ready</p>
      <p className="text-emerald-600 text-sm mt-1">You&apos;re set up and ready to feel every moment.</p>
      <Button size="sm" className="mt-4" onClick={() => navigate('/send-feeling')}>
        Send a feeling
      </Button>
    </div>
  )
}
