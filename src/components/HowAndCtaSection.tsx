import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface HowAndCtaSectionProps {
  onOpenSupplierModal: () => void;
}

export const HowAndCtaSection: React.FC<HowAndCtaSectionProps> = ({
  onOpenSupplierModal,
}) => {
  return (
    <>
      <section id="supplier" className="py-4">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-gradient-to-l from-[#102C46] to-[#0C7D76] p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#A7E4DB] mb-2">
                هل أنت مورد أو تاجر مستلزمات طبية؟
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">
                اعرض منتجاتك أمام العيادات والمستشفيات في جميع المحافظات
              </h2>
              <p className="text-sm text-[#D6EAE8] leading-relaxed">
                سجّل نشاطك التجاري الآن لاستقبال طلبات عروض الأسعار المنظمة
                وإدارة عروضك مباشرة عبر بوابة الموردين.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSupplierModal}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#087F79] text-sm font-extrabold hover:bg-[#F3FAFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>سجّل اهتمامك كمورد</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <section id="how" className="py-12 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-bold text-[#0C9B91] mb-1">
              آلية العمل
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102C46]">
              كيف تعمل MEDI SOUQ؟
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E4EEEF] rounded-2xl p-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E8F6F4] text-[#0C9B91] font-extrabold text-sm mb-4">
                ٠١
              </span>
              <h3 className="text-base font-bold text-[#102C46] mb-2">
                ابحث وحدد المواصفات
              </h3>
              <p className="text-xs sm:text-sm text-[#526273] leading-relaxed">
                استخدم البحث الفوري أو الأقسام الطبية والمحافظات للوصول إلى
                المنتج المطلوب ومواصفاته الفنية.
              </p>
            </div>

            <div className="bg-white border border-[#E4EEEF] rounded-2xl p-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E8F6F4] text-[#0C9B91] font-extrabold text-sm mb-4">
                ٠٢
              </span>
              <h3 className="text-base font-bold text-[#102C46] mb-2">
                قارن الموردين والكميات
              </h3>
              <p className="text-xs sm:text-sm text-[#526273] leading-relaxed">
                راجع سعر الوحدة، الحد الأدنى للطلب (MOQ)، المحافظة، ومدة التوريد
                بين الموردين قبل الإضافة للسلة.
              </p>
            </div>

            <div className="bg-white border border-[#E4EEEF] rounded-2xl p-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E8F6F4] text-[#0C9B91] font-extrabold text-sm mb-4">
                ٠٣
              </span>
              <h3 className="text-base font-bold text-[#102C46] mb-2">
                أرسل طلب عرض سعر موحد
              </h3>
              <p className="text-xs sm:text-sm text-[#526273] leading-relaxed">
                اجمع احتياجات منشأتك في سلة الأسعار وأرسل الطلب مع متابعة
                حالته مباشرة من قائمة طلباتي.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
