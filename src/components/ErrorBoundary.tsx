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
      message: error.message || 'An unexpected interface error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F3E9] text-[#171310] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-8 text-center space-y-4">
            <h1 className="font-display text-3xl font-semibold">
              Lassi n Café Chikmagalur
            </h1>
            <p className="text-sm text-[#452D20]">
              Something went wrong while rendering this view. Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.1em]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
