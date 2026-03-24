import { Link } from 'react-router-dom'
import { Heart, MessageCircle, Calendar, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'

const features = [
  {
    icon: Heart,
    title: 'Send a feeling',
    desc: 'Silently change your partner\'s wallpaper to match your mood — no words needed.',
    color: 'bg-rose-100 text-rose-600',
  },
  {
    icon: MessageCircle,
    title: 'Realtime messages',
    desc: 'A private space just for the two of you — warm, distraction-free chat.',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Calendar,
    title: 'Date planner',
    desc: 'Plan your next adventure together. No more forgotten date nights.',
    color: 'bg-amber-100 text-amber-600',
  },
  {
    icon: Target,
    title: 'Shared goals',
    desc: 'Dream together, grow together. Track what matters most to both of you.',
    color: 'bg-emerald-100 text-emerald-600',
  },
]

const installSteps = [
  { step: '1', icon: '🌐', label: 'Open in Safari', desc: 'BeClose must be installed from Safari on iPhone.' },
  { step: '2', icon: '📤', label: 'Tap Share', desc: 'Tap the Share button at the bottom of your screen.' },
  { step: '3', icon: '📱', label: 'Add to Home Screen', desc: 'Scroll down and tap "Add to Home Screen".' },
  { step: '4', icon: '❤️', label: 'Open BeClose', desc: 'Tap the BeClose icon on your Home Screen to launch the app.' },
]

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white page-enter" style={{ fontFamily: '"DM Sans", sans-serif' }}>
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 max-w-lg mx-auto" style={{ paddingTop: 'max(env(safe-area-inset-top), 20px)' }}>
        <div className="flex items-center gap-2">
          <span className="text-2xl">❤️</span>
          <span className="font-bold text-rose-700 text-lg" style={{ fontFamily: '"Playfair Display", serif' }}>BeClose</span>
        </div>
        <Link to="/auth">
          <Button variant="outline" size="sm">Sign in</Button>
        </Link>
      </header>

      {/* Hero */}
      <section className="px-6 pt-10 pb-14 text-center max-w-lg mx-auto">
        <div className="text-6xl mb-6 stagger-1">💕</div>
        <h1
          className="text-4xl font-bold text-stone-900 leading-tight mb-4 stagger-2"
          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
        >
          Stay close to the one you love
        </h1>
        <p className="text-stone-500 text-lg leading-relaxed mb-8 stagger-3">
          BeClose keeps you emotionally connected throughout the day — even when you're apart.
        </p>
        <div className="stagger-4">
          <Link to="/auth">
            <Button size="lg" className="w-full max-w-xs mx-auto">
              Get BeClose — it&apos;s free
            </Button>
          </Link>
        </div>
        <p className="text-xs text-stone-400 mt-3">No app store needed · Install directly on iPhone</p>
      </section>

      {/* Mock phone preview */}
      <div className="flex justify-center px-6 mb-12">
        <div className="relative w-48 h-80 bg-gradient-to-b from-rose-400 to-pink-500 rounded-[2.5rem] shadow-2xl overflow-hidden border-4 border-white">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
            <div className="text-5xl">💭</div>
            <div className="text-white text-center">
              <p className="text-sm font-semibold">Evgenii is thinking of you</p>
              <p className="text-xs opacity-80 mt-1">right now 💭</p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mt-2">
              <span className="text-2xl">❤️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <section className="px-6 pb-14 max-w-lg mx-auto">
        <h2
          className="text-2xl font-bold text-stone-900 text-center mb-6"
          style={{ fontFamily: '"Playfair Display", serif' }}
        >
          Everything you need, nothing you don&apos;t
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`flex items-start gap-4 bg-white rounded-2xl p-4 shadow-sm border border-rose-50 stagger-${i + 1}`}
            >
              <div className={`p-2.5 rounded-xl ${f.color} flex-shrink-0`}>
                <f.icon size={20} strokeWidth={2} />
              </div>
              <div>
                <h3 className="font-semibold text-stone-800 text-sm">{f.title}</h3>
                <p className="text-stone-500 text-sm mt-0.5 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Install guide */}
      <section className="px-6 pb-14 max-w-lg mx-auto">
        <div className="bg-rose-50 rounded-2xl p-6">
          <h2
            className="text-xl font-bold text-stone-900 text-center mb-2"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Install on iPhone in seconds
          </h2>
          <p className="text-stone-500 text-sm text-center mb-6">
            Add BeClose to your Home Screen for the full experience — no App Store needed.
          </p>
          <div className="space-y-4">
            {installSteps.map((s) => (
              <div key={s.step} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0 text-lg">
                  {s.icon}
                </div>
                <div>
                  <p className="font-semibold text-stone-800 text-sm">{s.label}</p>
                  <p className="text-stone-500 text-xs mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 text-center text-stone-400 text-xs max-w-lg mx-auto border-t border-rose-100" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 32px)' }}>
        <p>Made with ❤️ for Evgenii &amp; Tatiana</p>
        <p className="mt-1">BeClose · Stay close to the one you love</p>
      </footer>
    </div>
  )
}
