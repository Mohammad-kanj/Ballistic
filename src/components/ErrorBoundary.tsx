import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Ballistic ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <div className="w-full max-w-[360px] rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 space-y-3 text-center">
            <h2 className="font-display text-lg font-bold">Something went wrong</h2>
            <p className="text-xs text-[var(--text-secondary)] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-outline-accent w-full min-h-[44px] rounded-xl text-xs font-semibold"
            >
              Reload Ballistic
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
