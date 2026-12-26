import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error.includes('insufficient permissions')
          ? 'You do not have permission to perform this action. Please sign in with the right account.'
          : parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-16 bg-surface-bg">
          <div className="max-w-md w-full rounded-2xl bg-white border border-line-subtle p-8 text-center shadow-[0_12px_36px_rgba(37,33,58,0.06)]">
            <h2 className="text-xl font-semibold text-ink-primary">Something went wrong</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.assign('/');
              }}
              className="mt-6 px-6 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Return home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
