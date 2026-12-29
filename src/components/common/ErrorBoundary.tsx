import React, { Component, ErrorInfo, ReactNode } from 'react';
import { WarningCircle, ArrowCounterClockwise, House } from '@phosphor-icons/react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught component error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F3F4F6] flex items-center justify-center p-4">
          <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-xl text-center space-y-6">
            <div className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-500/15 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
              <WarningCircle className="w-7 h-7" weight="duotone" />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
                Something went wrong
              </h2>
              <p className="text-sm text-[#64748B] dark:text-[#9CA3AF]">
                A temporary display issue occurred while loading this view.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-2.5 px-5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowCounterClockwise className="w-4 h-4" weight="bold" />
                <span>Try again</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full py-2.5 px-5 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#E2E8F0] dark:hover:bg-[#232933] transition-colors cursor-pointer"
              >
                <House className="w-4 h-4" weight="bold" />
                <span>Go home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
