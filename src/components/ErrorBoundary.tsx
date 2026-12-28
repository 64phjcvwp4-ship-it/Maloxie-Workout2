import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { MaloxieButton } from './ui/MaloxieButton';

interface Props {
  children: ReactNode;
  resetKey?: string | number;
  compact?: boolean;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `${parsed.error} (${parsed.operationType ?? 'operation'} at ${parsed.path ?? 'database'})`;
      }
    } catch {
      const lower = readable.toLowerCase();
      if (
        lower.includes('dynamically imported module') ||
        lower.includes('importing a module script failed') ||
        lower.includes('failed to fetch') ||
        lower.includes('load failed') ||
        lower.includes('networkerror') ||
        lower.includes('loading chunk')
      ) {
        readable =
          'This section could not load because the device is offline and this resource was not cached yet. Reconnect briefly once, or try again.';
      }
    }
    return { hasError: true, errorMessage: readable };
  }

  public componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Maloxie ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  public render() {
    if (this.state.hasError) {
      const inner = (
        <div className="max-w-lg w-full maloxie-block p-8 space-y-4">
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#C84608]">
            Application Recovery
          </p>
          <h1 className="text-2xl font-display font-semibold tracking-[-0.025em] text-[#261A66]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#5B528C] leading-relaxed break-words">
            {this.state.errorMessage}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <MaloxieButton variant="primary" size="md" onClick={this.handleReset}>
              Try Again
            </MaloxieButton>
            <MaloxieButton
              variant="secondary"
              size="md"
              onClick={() => window.location.reload()}
            >
              Reload Maloxie
            </MaloxieButton>
          </div>
        </div>
      );

      if (this.props.compact) {
        return <div className="w-full flex items-center justify-center py-12">{inner}</div>;
      }

      return (
        <div className="min-h-screen bg-[#FFFFFF] text-[#261A66] flex items-center justify-center p-6">
          {inner}
        </div>
      );
    }

    return this.props.children;
  }
}
