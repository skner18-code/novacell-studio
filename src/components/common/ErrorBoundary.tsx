import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado al renderizar la interfaz.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[NovaCell ErrorBoundary]', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#05070f] text-slate-100 flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl bg-[#090e1f] border border-rose-500/40 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-xl font-bold text-white">
                Ocurrió un problema al cargar el estudio
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                Tus proyectos guardados en el servidor siguen seguros. Intenta recuperar la vista o
                recargar la página.
              </p>
              {this.state.errorMessage && (
                <p className="text-xs font-mono text-rose-300 bg-black/50 border border-white/10 rounded-xl p-3 break-words">
                  {this.state.errorMessage}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00f5d4] text-slate-950 font-semibold text-xs hover:brightness-110 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reintentar</span>
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
              >
                <span>Recargar página</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
