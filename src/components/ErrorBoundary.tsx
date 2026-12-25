import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI Error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F9F8F4] flex items-center justify-center p-6 text-center"
        >
          <div className="max-w-md space-y-4 bg-white p-8 rounded-2xl border border-[#E4E1D6] shadow-sm">
            <img
              src="/assets/bouquets/logo-baboonj-exact.png"
              alt="بابونج"
              className="h-16 mx-auto opacity-80"
              style={{ filter: 'brightness(0.35) saturate(2.4) hue-rotate(190deg)' }}
            />
            <h1 className="text-xl font-bold text-[#111936]">عذراً، حدث خطأ غير متوقع</h1>
            <p className="text-sm text-[#4B5368] leading-relaxed">
              يرجى إعادة تحميل الصفحة أو التواصل معنا مباشرة عبر واتساب.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#22367B] text-[#DDD798] text-sm font-semibold hover:bg-[#1A2A63] transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
