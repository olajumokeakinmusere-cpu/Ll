import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LinguaLearn ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F1] p-6 text-[#382D28]">
          <div className="max-w-md rounded-2xl border border-[#382D28]/15 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF3F2] text-[#B42318]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[#382D28]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5B53]">
              LinguaLearn encountered an unexpected problem while syncing your session. Please
              reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reload LinguaLearn</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
