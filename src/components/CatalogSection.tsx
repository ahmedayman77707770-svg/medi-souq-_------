import React from 'react';
import { ArrowLeft, LogIn, Plus, ShoppingBag, UserCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CategoryId, MarketplaceProduct, SortOption } from '../types/marketplace';
import { EGYPT_GOVERNORATES, formatEgp, getBestOffer } from '../utils/marketplace';
import { ProductVisual } from './ProductVisual';

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'كل المنتجات' },
  { id: 'devices', label: 'الأجهزة الطبية' },
  { id: 'consumables', label: 'المستهلكات الطبية' },
  { id: 'surgical', label: 'الأدوات الجراحية' },
  { id: 'furniture', label: 'تجهيزات طبية' },
  { id: 'dental', label: 'مستلزمات الأسنان' },
];

interface CatalogSectionProps {
  products: MarketplaceProduct[];
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
  selectedGovernorate: string;
  onGovernorateChange: (governorate: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  searchTerm: string;
  onResetFilters: () => void;
  onInspectProduct: (product: MarketplaceProduct) => void;
  onQuickAdd: (product: MarketplaceProduct) => void;
  user: User | null;
  onSignIn: () => void;
  onOpenAddProduct: () => void;
  onOpenWorkspace: () => void;
  showInlineBasket?: boolean;
  basketCount?: number;
  onOpenBasket?: () => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  activeCategory,
  onCategoryChange,
  selectedGovernorate,
  onGovernorateChange,
  sortBy,
  onSortChange,
  searchTerm,
  onResetFilters,
  onInspectProduct,
  onQuickAdd,
  user,
  onSignIn,
  onOpenAddProduct,
  onOpenWorkspace,
  showInlineBasket = false,
  basketCount = 0,
  onOpenBasket,
}) => {
  const hasActiveFilter =
    activeCategory !== 'all' ||
    selectedGovernorate !== 'all' ||
    searchTerm.trim() !== '' ||
    sortBy !== 'default';

  return (
    <section id="catalog" className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold text-[#0C9B91] mb-1">
              الكتالوج التفاعلي والمقارنة
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102C46]">
              تصفح المنتجات وقارن عروض الموردين
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {showInlineBasket && onOpenBasket && (
              <button
                type="button"
                onClick={onOpenBasket}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0C9B91] text-white text-xs font-bold hover:bg-[#0A847B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>سلة الأسعار ({basketCount})</span>
              </button>
            )}
            {user ? (
              <>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE7EA] bg-white text-xs font-bold text-[#102C46] hover:border-[#0C9B91] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-[#0C9B91]" aria-hidden="true" />
                  <span>{user.displayName || user.email}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAddProduct}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102C46] text-white text-xs font-bold hover:bg-[#193F63] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>أضف منتجاً للكتالوج</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE7EA] bg-white text-xs font-bold text-[#102C46] hover:border-[#0C9B91] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>طلباتي</span>
                </button>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#B9DCD8] bg-white text-xs font-bold text-[#0C9B91] hover:bg-[#F3FAFA] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>تسجيل الدخول بحساب جوجل لحفظ الطلبات</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Category Filter Tabs & Secondary Controls */}
        <div className="bg-white border border-[#E4EEEF] rounded-xl p-3 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="تصفية حسب القسم"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onCategoryChange(category.id)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0C9B91] text-white'
                      : 'bg-[#F4F8F9] text-[#526273] hover:text-[#102C46] hover:bg-[#EBF3F4]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <label htmlFor="governorate-filter" className="sr-only">
              تصفية حسب المحافظة
            </label>
            <select
              id="governorate-filter"
              value={selectedGovernorate}
              onChange={(e) => onGovernorateChange(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#DCE7EA] bg-[#FAFDFC] text-xs font-semibold text-[#102C46] outline-none focus:border-[#0C9B91]"
            >
              <option value="all">كل المحافظات</option>
              {EGYPT_GOVERNORATES.map((gov) => (
                <option key={gov} value={gov}>
                  {gov}
                </option>
              ))}
            </select>

            <label htmlFor="sort-select" className="sr-only">
              ترتيب المنتجات
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="px-3 py-2 rounded-lg border border-[#DCE7EA] bg-[#FAFDFC] text-xs font-semibold text-[#102C46] outline-none focus:border-[#0C9B91]"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="price_asc">الأقل سعراً أولاً</option>
              <option value="price_desc">الأعلى سعراً أولاً</option>
              <option value="moq_asc">أقل كمية طلب (MOQ)</option>
            </select>
          </div>
        </div>

        {/* Result Count & Reset Row */}
        <div className="flex items-center justify-between text-xs text-[#526273] mb-5">
          <span data-testid="catalog-count" className="tabular-nums font-semibold">
            عرض {products.length} منتجاً طبياً
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="font-bold text-[#0C9B91] hover:underline cursor-pointer"
            >
              عرض الكل وإعادة الضبط
            </button>
          )}
        </div>

        {/* Product Grid or Empty State */}
        {products.length === 0 ? (
          <div
            data-testid="catalog-empty"
            className="bg-white border border-[#E4EEEF] rounded-2xl p-12 text-center"
          >
            <p className="text-base font-bold text-[#102C46] mb-2">
              لا توجد منتجات مطابقة لخيارات البحث الحالية
            </p>
            <p className="text-xs text-[#526273] mb-5">
              جرّب تغيير كلمة البحث أو اختيار محافظة أو قسم آخر.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-5 py-2.5 bg-[#0C9B91] text-white text-xs font-bold rounded-lg hover:bg-[#0A847B] transition-colors cursor-pointer"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {products.map((product) => {
              const bestOffer = getBestOffer(product);
              const inStockCount = product.offers.filter((o) => o.inStock).length;

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.id}`}
                  className="group bg-white border border-[#E4EEEF] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B9DCD8] hover:shadow-sm"
                >
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    fallbackKind={product.fallbackKind}
                    alt={product.name}
                    sku={product.sku}
                  />

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#5D7385] font-semibold mb-2">
                      <span className="text-[#0C9B91]">{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {product.offers.length}{' '}
                        {product.offers.length === 1 ? 'مورد' : 'موردين'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{inStockCount > 0 ? 'متوفر' : 'توريد بالطلب'}</span>
                    </div>

                    <h3 className="text-base font-bold text-[#102C46] leading-snug mb-2">
                      {product.name}
                    </h3>

                    <p className="text-xs text-[#526273] leading-relaxed mb-4 line-clamp-2">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-[#EDF3F4]">
                      <div className="flex items-baseline justify-between gap-2 mb-3.5">
                        <div>
                          <span className="block text-[11px] text-[#5D7385]">
                            يبدأ من ({bestOffer.governorate})
                          </span>
                          <span className="text-base font-extrabold text-[#102C46] tabular-nums">
                            {formatEgp(bestOffer.priceEgp)}
                          </span>
                          <span className="text-[11px] text-[#526273]">
                            {' '}
                            / {bestOffer.unit}
                          </span>
                        </div>
                        <div className="text-left">
                          <span className="block text-[11px] text-[#5D7385]">
                            أقل كمية
                          </span>
                          <span className="text-xs font-bold text-[#102C46] tabular-nums">
                            {bestOffer.moq} {bestOffer.unit}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg border border-[#DCE7EA] bg-[#FAFDFC] text-xs font-bold text-[#102C46] hover:border-[#0C9B91] hover:text-[#0C9B91] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>مقارنة العروض</span>
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg bg-[#0C9B91] text-white text-xs font-bold hover:bg-[#0A847B] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          أضف للسلة
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
