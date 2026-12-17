import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import type { MarketplaceProduct, ProductOffer } from '../types/marketplace';
import { formatEgp, getBestOffer } from '../utils/marketplace';
import { ProductVisual } from './ProductVisual';

interface ProductComparisonModalProps {
  product: MarketplaceProduct | null;
  onClose: () => void;
  onAddOfferToBasket: (
    product: MarketplaceProduct,
    offer: ProductOffer,
    quantity: number,
  ) => void;
}

export const ProductComparisonModal: React.FC<ProductComparisonModalProps> = ({
  product,
  onClose,
  onAddOfferToBasket,
}) => {
  const [selectedOfferId, setSelectedOfferId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (!product) return;
    const best = getBestOffer(product);
    setSelectedOfferId(best.id);
    setQuantity(best.moq);
  }, [product]);

  if (!product) return null;

  const selectedOffer =
    product.offers.find((o) => o.id === selectedOfferId) || getBestOffer(product);

  const handleSelectOffer = (offer: ProductOffer) => {
    setSelectedOfferId(offer.id);
    setQuantity((prev) => Math.max(offer.moq, prev));
  };

  const handleAdd = () => {
    onAddOfferToBasket(product, selectedOffer, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#102C46]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white border border-[#DCE7EA] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 z-10 bg-white border-b border-[#E4EEEF] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#0C9B91]">
              {product.categoryLabel} ·{' '}
              <span className="font-mono-tabular">{product.sku}</span>
            </p>
            <h2
              id="product-modal-title"
              className="text-lg sm:text-xl font-extrabold text-[#102C46]"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة مقارنة العروض"
            className="w-9 h-9 rounded-lg bg-[#F4F8F9] text-[#526273] hover:text-[#102C46] hover:bg-[#E7F0F2] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <ProductVisual
              imageUrl={product.imageUrl}
              fallbackKind={product.fallbackKind}
              alt={product.name}
              sku={product.sku}
              className="rounded-xl border border-[#E4EEEF]"
            />

            <p className="text-xs sm:text-sm text-[#526273] leading-relaxed">
              {product.description}
            </p>

            <div className="border-t border-[#EDF3F4] pt-4">
              <h3 className="text-xs font-bold text-[#102C46] mb-2.5">
                المواصفات الفنية الأساسية
              </h3>
              <ul className="space-y-1.5 text-xs text-[#526273]">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#0C9B91] shrink-0" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <h3 className="text-sm font-bold text-[#102C46] mb-3">
              مقارنة عروض الموردين ({product.offers.length})
            </h3>

            <div className="space-y-2.5 mb-6">
              {product.offers.map((offer) => {
                const isSelected = offer.id === selectedOffer.id;
                return (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => handleSelectOffer(offer)}
                    aria-pressed={isSelected}
                    className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0C9B91] bg-[#F2FAFA]'
                        : 'border-[#E4EEEF] bg-white hover:border-[#B9DCD8]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-sm font-bold text-[#102C46]">
                        {offer.supplierName}
                      </span>
                      <span className="text-base font-extrabold text-[#0C9B91] tabular-nums">
                        {formatEgp(offer.priceEgp)}{' '}
                        <span className="text-[11px] font-medium text-[#526273]">
                          / {offer.unit}
                        </span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#526273]">
                      <span>{offer.governorate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        أقل كمية: {offer.moq} {offer.unit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        التوريد: {offer.leadTimeDays} أيام
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          offer.inStock
                            ? 'text-[#0A847B] font-semibold'
                            : 'text-[#8A6416] font-semibold'
                        }
                      >
                        {offer.inStock ? 'متوفر بالمخزن' : 'توريد بالطلب'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-auto bg-[#FAFDFC] border border-[#E4EEEF] rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs text-[#526273]">
                    الكمية المطلوبة (الحد الأدنى {selectedOffer.moq}{' '}
                    {selectedOffer.unit})
                  </span>
                  <span className="text-sm font-bold text-[#102C46] tabular-nums">
                    الإجمالي التقديري:{' '}
                    {formatEgp(quantity * selectedOffer.priceEgp)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.max(selectedOffer.moq, q - 1))
                    }
                    aria-label="إنقاص الكمية"
                    className="w-9 h-9 rounded-lg border border-[#DCE7EA] bg-white text-[#102C46] flex items-center justify-center hover:border-[#0C9B91] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={selectedOffer.moq}
                    value={quantity}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) {
                        setQuantity(Math.max(selectedOffer.moq, Math.floor(val)));
                      }
                    }}
                    aria-label="الكمية المطلوبة"
                    className="w-16 text-center py-1.5 rounded-lg border border-[#DCE7EA] bg-white text-sm font-bold text-[#102C46] tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="زيادة الكمية"
                    className="w-9 h-9 rounded-lg border border-[#DCE7EA] bg-white text-[#102C46] flex items-center justify-center hover:border-[#0C9B91] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                data-testid="modal-add-to-basket"
                className="w-full py-3 bg-[#0C9B91] text-white text-sm font-bold rounded-lg hover:bg-[#0A847B] transition-colors cursor-pointer"
              >
                أضف عرض «{selectedOffer.supplierName}» إلى سلة الأسعار
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
