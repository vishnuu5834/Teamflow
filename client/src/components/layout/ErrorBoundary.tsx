import { Component, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }


  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center p-6">
          <section className="max-w-md text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-slate-500">Reload the page and try again.</p>
            <button onClick={() => window.location.reload()} className="mt-4 rounded bg-indigo-600 px-4 py-2 text-white">Reload</button>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}
