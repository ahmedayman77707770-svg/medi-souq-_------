import React from 'react';

interface FooterProps {
  onOpenSupplierModal: () => void;
  onOpenWorkspace: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenSupplierModal,
  onOpenWorkspace,
}) => {
  return (
    <footer className="bg-[#102C46] text-[#D8E5EB] border-t border-[#1C3D5C]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-base font-extrabold text-white">
            MEDI <span className="text-[#35C4BA]">SOUQ</span>
          </p>
          <p className="text-xs text-[#AFC2CE] mt-1">
            السوق الطبي المصري · منصة مقارنة المستلزمات وطلبات عروض الأسعار
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#D8E5EB]">
          <a href="#catalog" className="hover:text-white transition-colors">
            الكتالوج
          </a>
          <button
            type="button"
            onClick={onOpenSupplierModal}
            className="hover:text-white transition-colors cursor-pointer"
          >
            انضم كمورد
          </button>
          <button
            type="button"
            onClick={onOpenWorkspace}
            className="hover:text-white transition-colors cursor-pointer"
          >
            طلباتي
          </button>
        </div>
      </div>
    </footer>
  );
};
