import { NavLink, useNavigate } from 'react-router-dom'
import { Home, Heart, MessageCircle, Calendar, MoreHorizontal } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const mainNavItems = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/send-feeling', icon: Heart, label: 'Feelings' },
  { to: '/messages', icon: MessageCircle, label: 'Messages' },
  { to: '/dates', icon: Calendar, label: 'Dates' },
]

const moreItems = [
  { to: '/goals', label: 'Goals', emoji: '🎯' },
  { to: '/journal', label: 'Journal', emoji: '📖' },
  { to: '/milestones', label: 'Milestones', emoji: '🏆' },
  { to: '/settings', label: 'Settings', emoji: '⚙️' },
]

export function BottomNav() {
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <>
      {/* More sheet backdrop */}
      {isMoreOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsMoreOpen(false)}
        />
      ) : null}

      {/* More sheet */}
      <div
        className={cn(
          'fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300',
          isMoreOpen ? 'translate-y-0' : 'translate-y-full',
        )}
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}
      >
        <div className="w-12 h-1 rounded-full bg-stone-200 mx-auto mt-3 mb-4" />
        <div className="grid grid-cols-2 gap-3 px-6 pb-2">
          {moreItems.map((item) => (
            <button
              key={item.to}
              onClick={() => {
                setIsMoreOpen(false)
                navigate(item.to)
              }}
              className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 hover:bg-rose-100 transition-colors"
            >
              <span className="text-2xl">{item.emoji}</span>
              <span className="font-medium text-stone-700">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom nav bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-md border-t border-rose-100"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
          {mainNavItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-150 min-w-[56px]',
                  isActive ? 'text-rose-600' : 'text-stone-400 hover:text-stone-600',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={isActive ? 'text-rose-600' : ''}
                  />
                  <span className="text-[10px] font-medium">{label}</span>
                </>
              )}
            </NavLink>
          ))}

          <button
            onClick={() => setIsMoreOpen(true)}
            className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-150 min-w-[56px] text-stone-400 hover:text-stone-600"
          >
            <MoreHorizontal size={22} strokeWidth={1.8} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>
    </>
  )
}
