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
      message: error.message || 'حدث خطأ غير متوقع في المنصة.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] p-8 rounded-sm space-y-4 text-center">
            <h1 className="font-serif text-2xl font-bold">
              تعذر عرض المحتوى مؤقتًا
            </h1>
            <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3] leading-relaxed">
              حدث خلل تقني أثناء الاتصال بالمنصة. يمكنك إعادة تحديث الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-6 min-h-[44px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] text-sm font-semibold rounded-sm cursor-pointer"
            >
              تحديث الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
