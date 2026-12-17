import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  basketCount: number;
  onOpenBasket: () => void;
  onOpenWorkspace: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  basketCount,
  onOpenBasket,
  onOpenWorkspace,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E4EEEF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="text-xl font-extrabold tracking-tight text-[#102C46] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0C9B91]"
        >
          MEDI <span className="text-[#0C9B91]">SOUQ</span>
        </a>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#526273]"
        >
          <a
            href="#catalog"
            className="hover:text-[#102C46] transition-colors whitespace-nowrap shrink-0"
          >
            الكتالوج
          </a>
          <a
            href="#how"
            className="hover:text-[#102C46] transition-colors whitespace-nowrap shrink-0"
          >
            كيف تعمل المنصة
          </a>
          <a
            href="#supplier"
            className="hover:text-[#102C46] transition-colors whitespace-nowrap shrink-0"
          >
            للموردين
          </a>
          <button
            type="button"
            onClick={onOpenWorkspace}
            className="hover:text-[#102C46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            طلباتي
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBasket}
            data-testid="open-basket-btn"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0C9B91] text-white text-xs sm:text-sm font-bold hover:bg-[#0A847B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102C46]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>سلة الأسعار</span>
            <span
              data-testid="basket-count"
              className="tabular-nums font-bold"
            >
              ({basketCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
