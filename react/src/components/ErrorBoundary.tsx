import { Component, type ReactNode } from 'react'

interface Props {
  /** What to show instead, given the error. */
  fallback(error: Error): ReactNode
  children: ReactNode
}

interface State {
  error: Error | null
}

/** Small boundary for the Component Lab: a throwing prop combination shows a message. Reset it with `key`. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  render() {
    return this.state.error ? this.props.fallback(this.state.error) : this.props.children
  }
}
