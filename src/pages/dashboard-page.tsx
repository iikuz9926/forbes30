import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Sparkles } from 'lucide-react'
import { AppLayout } from '@/components/features/app-layout'
import { MoodWidget } from '@/components/features/mood-widget'
import { PushPrompt } from '@/components/features/push-prompt'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/hooks/use-app-store'
import { getRecentMoments } from '@/services/moments'
import { getDatePlans } from '@/services/dates'
import { getGoals } from '@/services/goals'
import { getFeelingById } from '@/lib/feelings'
import { formatRelativeTime } from '@/lib/utils'
import { useState } from 'react'

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function DashboardPage() {
  const { profile, couple, partnerProfile } = useAppStore()
  const [isHidePushPrompt, setIsHidePushPrompt] = useState(false)

  const coupleId = couple?.id ?? ''
  const myProfileId = profile?.id ?? ''

  const { data: moments = [] } = useQuery({
    queryKey: ['moments', coupleId],
    queryFn: () => getRecentMoments(coupleId, 3),
    enabled: !!coupleId,
  })

  const { data: dates = [] } = useQuery({
    queryKey: ['dates', coupleId],
    queryFn: () => getDatePlans(coupleId),
    enabled: !!coupleId,
  })

  const { data: goals = [] } = useQuery({
    queryKey: ['goals', coupleId],
    queryFn: () => getGoals(coupleId),
    enabled: !!coupleId,
  })

  const upcomingDates = dates
    .filter((d) => d.date_time && new Date(d.date_time) > new Date())
    .slice(0, 2)

  const activeGoals = goals.filter((g) => !g.completed_at).slice(0, 2)

  const receivedMoments = moments.filter((m) => m.sender_id !== myProfileId)

  if (!profile || !couple) return null

  return (
    <AppLayout>
      <div
        className="flex flex-col gap-4 px-4 page-enter"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 20px)', paddingBottom: '16px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-stone-400 text-xs uppercase tracking-wide">{getGreeting()}</p>
            <h1
              className="text-2xl font-bold text-stone-900 leading-tight"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              {profile.display_name} ☀️
            </h1>
          </div>
          <Link to="/settings">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-lg">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span>{profile.display_name.charAt(0).toUpperCase()}</span>
              )}
            </div>
          </Link>
        </div>

        {/* Shortcut setup banner */}
        {!profile.shortcut_setup_complete ? (
          <Link to="/settings?tab=wallpaper" className="stagger-1">
            <div className="bg-gradient-to-r from-violet-100 to-purple-100 rounded-2xl p-4 flex items-center gap-3">
              <Sparkles size={18} className="text-violet-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-violet-900">Set up wallpaper moments</p>
                <p className="text-xs text-violet-600">Takes 2 minutes — changes your wallpaper when a feeling arrives</p>
              </div>
              <ChevronRight size={16} className="text-violet-400" />
            </div>
          </Link>
        ) : null}

        {/* Send a feeling CTA */}
        <Link to="/send-feeling" className="stagger-2 block">
          <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl p-5 text-white shadow-md active:scale-95 transition-transform">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-lg" style={{ fontFamily: '"Playfair Display", serif' }}>
                  Send a feeling
                </p>
                <p className="text-rose-100 text-sm mt-0.5">
                  {partnerProfile ? `Let ${partnerProfile.display_name} know you&apos;re thinking of them` : 'Share how you feel'}
                </p>
              </div>
              <span className="text-4xl">💕</span>
            </div>
          </div>
        </Link>

        {/* Push prompt */}
        {!isHidePushPrompt && profile && (
          <div className="stagger-2">
            <PushPrompt
              userId={profile.user_id}
              profileId={profile.id}
              onDismiss={() => setIsHidePushPrompt(true)}
            />
          </div>
        )}

        {/* Recent feelings */}
        {receivedMoments.length > 0 ? (
          <div className="stagger-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-stone-700 text-sm">Recent feelings</h2>
              <Link to="/send-feeling" className="text-xs text-rose-500">See all</Link>
            </div>
            <div className="space-y-2">
              {receivedMoments.map((moment, i) => {
                const feeling = getFeelingById(moment.feeling_id)
                return (
                  <Link key={moment.id} to={`/moments/${moment.id}`}>
                    <div
                      className={`flex items-center gap-3 bg-gradient-to-r ${feeling?.gradient ?? 'from-rose-100 to-pink-100'} rounded-2xl p-3 stagger-${i + 1}`}
                    >
                      <span className="text-2xl">{feeling?.emoji ?? '💕'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-stone-800 truncate">
                          {feeling?.label ?? moment.feeling_id}
                        </p>
                        {moment.message_text ? (
                          <p className="text-xs text-stone-600 truncate">{moment.message_text}</p>
                        ) : null}
                      </div>
                      <span className="text-xs text-stone-500 flex-shrink-0">{formatRelativeTime(moment.sent_at)}</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ) : (
          <Card className="stagger-3">
            <CardContent className="text-center py-4">
              <p className="text-stone-400 text-sm">No feelings yet — send the first one 💕</p>
            </CardContent>
          </Card>
        )}

        {/* Mood */}
        {profile && couple ? (
          <div className="stagger-3">
            <MoodWidget coupleId={couple.id} userId={profile.id} partnerName={profile.display_name} />
          </div>
        ) : null}

        {/* Upcoming dates */}
        {upcomingDates.length > 0 ? (
          <div className="stagger-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-stone-700 text-sm">Upcoming dates</h2>
              <Link to="/dates" className="text-xs text-rose-500">See all</Link>
            </div>
            <div className="space-y-2">
              {upcomingDates.map((date) => (
                <Link key={date.id} to="/dates">
                  <Card>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📅</span>
                        <div>
                          <p className="text-sm font-medium text-stone-800">{date.title}</p>
                          {date.date_time ? (
                            <p className="text-xs text-stone-400">
                              {new Date(date.date_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {/* Active goals */}
        {activeGoals.length > 0 ? (
          <div className="stagger-5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-stone-700 text-sm">Shared goals</h2>
              <Link to="/goals" className="text-xs text-rose-500">See all</Link>
            </div>
            <div className="space-y-2">
              {activeGoals.map((goal) => (
                <Link key={goal.id} to="/goals">
                  <Card>
                    <CardTitle className="text-sm mb-2">{goal.title}</CardTitle>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <Progress value={goal.progress} className="flex-1" />
                        <span className="text-xs text-stone-400 flex-shrink-0">{goal.progress}%</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {/* Partner mood */}
        {partnerProfile && (
          <Card className="stagger-5">
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-sm font-semibold text-rose-700">
                  {partnerProfile.display_name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs text-stone-400">{partnerProfile.display_name}</p>
                  <p className="text-sm text-stone-600">Connected ❤️</p>
                </div>
                <Link to="/messages" className="ml-auto">
                  <Button variant="secondary" size="sm">Message</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  )
}
