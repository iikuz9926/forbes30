export const FEELINGS = [
  {
    id: 'thinking-of-you',
    label: 'Thinking of you',
    emoji: '💭',
    gradient: 'from-violet-200 to-purple-300',
    defaultNote: 'Evgenii is thinking of you right now 💭',
  },
  {
    id: 'miss-you',
    label: 'Miss you',
    emoji: '🌙',
    gradient: 'from-indigo-200 to-blue-300',
    defaultNote: 'Someone misses you a little too much 🌙',
  },
  {
    id: 'so-proud-of-you',
    label: 'So proud of you',
    emoji: '⭐',
    gradient: 'from-amber-100 to-yellow-200',
    defaultNote: "I just want you to know — I'm so proud of you ⭐",
  },
  {
    id: 'you-make-me-smile',
    label: 'You make me smile',
    emoji: '😊',
    gradient: 'from-rose-100 to-pink-200',
    defaultNote: 'You make me smile just by existing 😊',
  },
  {
    id: 'need-a-hug',
    label: 'Need a hug',
    emoji: '🤍',
    gradient: 'from-slate-100 to-zinc-200',
    defaultNote: 'Could really use a hug from you right now 🤍',
  },
  {
    id: 'love-you-so-much',
    label: 'Love you so much',
    emoji: '❤️',
    gradient: 'from-red-200 to-rose-300',
    defaultNote: 'Just needed to say it — love you so much ❤️',
  },
  {
    id: 'cant-wait-to-see-you',
    label: "Can't wait to see you",
    emoji: '✨',
    gradient: 'from-teal-100 to-emerald-200',
    defaultNote: 'Counting down until I see your face ✨',
  },
  {
    id: 'having-a-tough-day',
    label: 'Having a tough day',
    emoji: '🌧️',
    gradient: 'from-gray-200 to-slate-300',
    defaultNote: 'Having a tough day. Just wanted you to know 🌧️',
  },
  {
    id: 'good-morning',
    label: 'Good morning',
    emoji: '☀️',
    gradient: 'from-orange-100 to-amber-200',
    defaultNote: 'Good morning, Tatiana ☀️ Hope your day is beautiful',
  },
  {
    id: 'good-night',
    label: 'Good night',
    emoji: '🌛',
    gradient: 'from-blue-200 to-indigo-300',
    defaultNote: 'Good night, Tatiana 🌛 Sweet dreams',
  },
] as const

export type FeelingId = (typeof FEELINGS)[number]['id']

export type Feeling = (typeof FEELINGS)[number]

export function getFeelingById(id: string): Feeling | undefined {
  return FEELINGS.find((f) => f.id === id) as Feeling | undefined
}
