import React from 'react';
import { Search } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/catalogSeed';

interface HeroSectionProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onOpenSupplierModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  onOpenSupplierModal,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section
      id="top"
      className="bg-gradient-to-b from-[#F4FAFA] to-[#FAFDFC] border-b border-[#E4EEEF]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-10 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center text-right">
            <p className="text-xs font-bold text-[#0C9B91] mb-3">
              السوق الطبي المصري · توريد مباشر للمنشآت الصحية
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#102C46] leading-[1.28] mb-4 max-w-xl">
              كل احتياجاتك الطبية{' '}
              <span className="text-[#0C9B91]">من موردين موثّقين</span>
            </h1>
            <p className="text-sm sm:text-base text-[#526273] leading-relaxed mb-7 max-w-xl">
              ابحث عن الأجهزة والمستهلكات والأدوات الجراحية، قارن الأسعار
              والحد الأدنى للطلب بين موردي القصر العيني والمحافظات، وأرسل طلب
              عرض سعر موحد لعيادتك أو مستشفاك.
            </p>

            <form
              onSubmit={handleSubmit}
              className="flex items-center bg-white border border-[#D4E2E5] rounded-xl p-1.5 shadow-xs max-w-xl focus-within:border-[#0C9B91] transition-colors"
            >
              <label htmlFor="hero-search" className="sr-only">
                ابحث عن منتج طبي أو قسم
              </label>
              <span className="px-3 text-[#0C9B91]" aria-hidden="true">
                <Search className="w-5 h-5" />
              </span>
              <input
                id="hero-search"
                type="search"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ابحث بالاسم، الرمز، أو اسم المورد (مثال: ضغط، نتريل)..."
                className="flex-1 min-w-0 bg-transparent text-sm text-[#102C46] placeholder:text-[#7D8F9F] outline-none py-2"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#0C9B91] text-white text-sm font-bold rounded-lg hover:bg-[#0A847B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                ابحث الآن
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#526273]">
              <span>مقارنة عروض متعددة بالجنيه المصري</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenSupplierModal}
                className="font-bold text-[#0C9B91] hover:underline cursor-pointer whitespace-nowrap"
              >
                هل أنت مورد؟ سجّل نشاطك التجاري
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-[#DCEAE9] bg-[#EDF5F5] min-h-[240px] lg:h-full">
              <img
                src={HERO_IMAGE_PATH}
                alt="تجهيزات ومستلزمات طبية حديثة في السوق الطبي المصري"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102C46]/85 via-[#102C46]/35 to-transparent p-5 text-white">
                <p className="text-xs font-semibold text-[#B9ECE6]">
                  كتالوج موحّد للعيادات والمعامل والمستشفيات
                </p>
                <p className="text-sm font-bold mt-1">
                  تغطية القصر العيني، القاهرة، الجيزة، الإسكندرية والدلتا
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E4EEEF] grid grid-cols-1 sm:grid-cols-3 gap-6 text-right">
          <div>
            <p className="text-sm font-bold text-[#102C46]">
              مقارنة الموردين في مكان واحد
            </p>
            <p className="text-xs text-[#526273] mt-1">
              اعرف السعر، أقل كمية للطلب، ومدة التوريد لكل مورد قبل الطلب.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-[#102C46]">
              طلبات عروض أسعار منظمة
            </p>
            <p className="text-xs text-[#526273] mt-1">
              أضف احتياجاتك إلى سلة الأسعار وأرسل طلباً رسمياً مع متابعة الحالة.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-[#102C46]">
              نشر مباشر لعروض الموردين
            </p>
            <p className="text-xs text-[#526273] mt-1">
              سجّل حسابك كمورد لإضافة منتجاتك وعرضها أمام المنشآت الطبية.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
