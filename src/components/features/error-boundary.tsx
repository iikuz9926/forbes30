import { Component, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-cream">
          <div className="text-center max-w-sm">
            <div className="text-5xl mb-4">💔</div>
            <h2 className="text-xl font-semibold text-stone-800 mb-2" style={{ fontFamily: '"Playfair Display", serif' }}>
              Something went wrong
            </h2>
            <p className="text-stone-500 text-sm mb-6">
              {this.state.error?.message ?? 'An unexpected error occurred.'}
            </p>
            <Button onClick={() => window.location.reload()}>Try again</Button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
