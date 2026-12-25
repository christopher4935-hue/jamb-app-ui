import { Component } from 'react'
import { Button, Card } from './ui'

export const Loading = () => (
  <div className="animate-pulse space-y-3" role="status" aria-label="Loading">
    <div className="h-6 w-1/2 rounded bg-line" />
    <div className="h-24 rounded-2xl bg-line" />
    <div className="h-24 rounded-2xl bg-line" />
  </div>
)

export const Empty = ({ children }) => <Card className="text-center text-sm text-muted">{children}</Card>

export const ErrorState = ({ message = 'Something went wrong.', onRetry }) => (
  <Card className="text-center" role="alert">
    <p className="text-sm text-muted">{message}</p>
    {onRetry && <Button className="mt-3" onClick={onRetry}>Try again</Button>}
  </Card>
)

export class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="p-4">
        <ErrorState message="This screen could not be shown." onRetry={() => window.location.reload()} />
      </div>
    )
  }
}
