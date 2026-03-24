import { type ReactNode } from 'react'
import { BottomNav } from './bottom-nav'

interface AppLayoutProps {
  children: ReactNode
  isHideNav?: boolean
}

export function AppLayout({ children, isHideNav = false }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-cream flex flex-col max-w-lg mx-auto relative">
      <main
        className="flex-1 flex flex-col overflow-y-auto"
        style={{ paddingBottom: isHideNav ? 'env(safe-area-inset-bottom)' : '80px' }}
      >
        {children}
      </main>
      {!isHideNav ? <BottomNav /> : null}
    </div>
  )
}
