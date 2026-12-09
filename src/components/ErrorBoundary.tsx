import React from 'react';
import { BrandWordmark } from './BrandWordmark';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFB] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-6">
          <div className="max-w-md w-full p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-center space-y-3">
            <h1 className="font-display text-xl font-bold inline-flex justify-center">
              <BrandWordmark />
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Something went wrong while rendering the page. Please refresh to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-lg cursor-pointer transition-colors"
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
