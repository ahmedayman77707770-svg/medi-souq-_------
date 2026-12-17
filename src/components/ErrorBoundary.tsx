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
      message: error.message || 'حدث خطأ غير متوقع أثناء تشغيل التطبيق.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#FAFDFC] flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white border border-[#DCE7EA] rounded-2xl p-8 text-right">
            <p className="text-xs font-bold text-[#0C9B91] mb-2">
              تنبيه النظام
            </p>
            <h1 className="text-xl font-bold text-[#102C46] mb-3">
              تعذر إكمال العملية المطلوبة
            </h1>
            <p className="text-sm text-[#526273] leading-relaxed mb-6">
              حدث خطأ تقني أثناء تحميل البيانات أو التحقق من الصلاحيات. يمكنك
              إعادة تحميل الصفحة للمتابعة.
            </p>
            <p className="text-xs font-mono-tabular bg-[#F4F8F9] border border-[#E4EEEF] rounded-lg p-3 text-[#526273] mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0C9B91] text-white text-sm font-bold rounded-lg hover:bg-[#0A847B] transition-colors cursor-pointer"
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
