import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  RfqBasketItem,
  RfqFormInput,
  RfqRequestRecord,
} from '../types/marketplace';
import {
  calculateBasketTotals,
  EGYPT_GOVERNORATES,
  formatEgp,
  validateRfqForm,
} from '../utils/marketplace';

interface RfqBasketDrawerProps {
  open: boolean;
  onClose: () => void;
  items: RfqBasketItem[];
  onUpdateQuantity: (
    productId: string,
    offerId: string,
    nextQuantity: number,
  ) => void;
  onRemoveItem: (productId: string, offerId: string) => void;
  onSubmitRfq: (form: RfqFormInput) => Promise<RfqRequestRecord>;
  user: User | null;
  onSignIn: () => void;
  onOpenWorkspace: () => void;
}

const INITIAL_FORM: RfqFormInput = {
  buyerName: '',
  buyerPhone: '',
  facilityName: '',
  governorate: '',
  notes: '',
};

export const RfqBasketDrawer: React.FC<RfqBasketDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitRfq,
  user,
  onSignIn,
  onOpenWorkspace,
}) => {
  const [form, setForm] = useState<RfqFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof RfqFormInput | 'items', string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedRfq, setConfirmedRfq] = useState<RfqRequestRecord | null>(
    null,
  );

  if (!open) return null;

  const totals = calculateBasketTotals(items);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validateRfqForm(form, items);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const created = await onSubmitRfq(form);
      setConfirmedRfq(created);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر إرسال طلب عرض السعر.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedRfq(null);
    setSubmitError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#102C46]/55 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-drawer-title"
    >
      <div className="bg-white w-full max-w-lg h-full flex flex-col border-r border-[#DCE7EA] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E4EEEF] flex items-center justify-between">
          <div>
            <h2
              id="rfq-drawer-title"
              className="text-lg font-extrabold text-[#102C46]"
            >
              سلة طلبات الأسعار
            </h2>
            <p className="text-xs text-[#526273]">
              <span className="tabular-nums">{totals.lineCount}</span>{' '}
              {totals.lineCount === 1 ? 'بند' : 'بنود'} ·{' '}
              <span className="tabular-nums">{totals.totalUnits}</span>{' '}
              {totals.totalUnits === 1 ? 'وحدة' : 'وحدات'} إجمالاً
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق سلة طلبات الأسعار"
            className="w-9 h-9 rounded-lg bg-[#F4F8F9] text-[#526273] hover:text-[#102C46] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedRfq ? (
            <div
              data-testid="rfq-confirmation"
              className="bg-[#F2FAFA] border border-[#B9DCD8] rounded-2xl p-6 text-right space-y-4"
            >
              <div className="flex items-center gap-2.5 text-[#0C9B91]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h3 className="text-base font-extrabold text-[#102C46]">
                  تم إرسال طلب عرض السعر بنجاح
                </h3>
              </div>

              <div className="text-xs text-[#526273] space-y-1.5 border-t border-[#DCEAE9] pt-3">
                <p>
                  رقم الطلب:{' '}
                  <span className="font-mono-tabular font-bold text-[#102C46]">
                    {confirmedRfq.id}
                  </span>
                </p>
                <p>
                  المنشأة: <b className="text-[#102C46]">{confirmedRfq.facilityName}</b> ({confirmedRfq.governorate})
                </p>
                <p>
                  الإجمالي التقديري:{' '}
                  <b className="text-[#102C46] tabular-nums">
                    {formatEgp(confirmedRfq.estimatedTotalEgp)}
                  </b>
                </p>
                <p>
                  طريقة الحفظ:{' '}
                  <b>
                    {confirmedRfq.storageMode === 'cloud'
                      ? 'محفوظ في حسابك السحابي'
                      : 'محفوظ محلياً على هذا المتصفح'}
                  </b>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenWorkspace();
                  }}
                  className="px-4 py-2.5 bg-[#0C9B91] text-white text-xs font-bold rounded-lg hover:bg-[#0A847B] cursor-pointer"
                >
                  متابعة طلباتي
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 border border-[#DCE7EA] bg-white text-xs font-bold text-[#102C46] rounded-lg cursor-pointer"
                >
                  العودة للكتالوج
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-[#DCE7EA] rounded-2xl">
              <p className="text-sm font-bold text-[#102C46] mb-1.5">
                سلة طلبات الأسعار فارغة حالياً
              </p>
              <p className="text-xs text-[#526273] mb-5">
                تصفح الكتالوج واختر المنتجات أو قارن عروض الموردين لإضافتها هنا.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 bg-[#0C9B91] text-white text-xs font-bold rounded-lg hover:bg-[#0A847B] cursor-pointer"
              >
                استعراض المنتجات
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3" data-testid="basket-items-list">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.offerId}`}
                    className="p-4 rounded-xl border border-[#E4EEEF] bg-[#FAFDFC]"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#102C46]">
                          {item.productName}
                        </h3>
                        <p className="text-xs text-[#526273] mt-0.5">
                          {item.supplierName} · {item.governorate}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.offerId)}
                        aria-label={`حذف ${item.productName} من السلة`}
                        className="p-1.5 text-[#718091] hover:text-[#B34B42] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E8F0F2]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              item.productId,
                              item.offerId,
                              item.quantity - 1,
                            )
                          }
                          aria-label={`إنقاص كمية ${item.productName}`}
                          className="w-7 h-7 rounded-md border border-[#DCE7EA] bg-white flex items-center justify-center text-[#102C46] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[2.5rem] text-center text-xs font-bold text-[#102C46] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              item.productId,
                              item.offerId,
                              item.quantity + 1,
                            )
                          }
                          aria-label={`زيادة كمية ${item.productName}`}
                          className="w-7 h-7 rounded-md border border-[#DCE7EA] bg-white flex items-center justify-center text-[#102C46] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[11px] text-[#5D7385] mr-1">
                          {item.unit} (حد أدنى {item.moq})
                        </span>
                      </div>

                      <span className="text-sm font-extrabold text-[#102C46] tabular-nums">
                        {formatEgp(item.quantity * item.unitPriceEgp)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#F4F8F9] rounded-xl p-4 flex items-center justify-between">
                <span className="text-xs font-bold text-[#526273]">
                  الإجمالي التقديري للطلب
                </span>
                <span
                  data-testid="basket-total"
                  className="text-lg font-extrabold text-[#102C46] tabular-nums"
                >
                  {formatEgp(totals.estimatedTotalEgp)}
                </span>
              </div>

              {!user && (
                <div className="p-3.5 rounded-xl border border-[#D4E6E5] bg-[#F5FAFA] flex items-center justify-between gap-3">
                  <p className="text-xs text-[#526273]">
                    سجّل الدخول بحساب جوجل لحفظ الطلب سحابياً ومتابعة حالته من أي جهاز.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#B9DCD8] text-xs font-bold text-[#0C9B91] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    تسجيل الدخول
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                <h3 className="text-sm font-bold text-[#102C46]">
                  بيانات المنشأة وإرسال الطلب
                </h3>

                <div>
                  <label
                    htmlFor="rfq-buyer-name"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    اسم مقدم الطلب *
                  </label>
                  <input
                    id="rfq-buyer-name"
                    type="text"
                    value={form.buyerName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, buyerName: e.target.value }))
                    }
                    placeholder="مثال: د. أحمد محمود"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                  />
                  {errors.buyerName && (
                    <p className="text-xs text-[#B34B42] mt-1">{errors.buyerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="rfq-buyer-phone"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    رقم الهاتف (واتساب / اتصال) *
                  </label>
                  <input
                    id="rfq-buyer-phone"
                    type="tel"
                    inputMode="tel"
                    value={form.buyerPhone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, buyerPhone: e.target.value }))
                    }
                    placeholder="01012345678"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm font-mono-tabular outline-none focus:border-[#0C9B91]"
                  />
                  {errors.buyerPhone && (
                    <p className="text-xs text-[#B34B42] mt-1">{errors.buyerPhone}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="rfq-facility"
                      className="block text-xs font-bold text-[#526273] mb-1"
                    >
                      اسم العيادة / المستشفى *
                    </label>
                    <input
                      id="rfq-facility"
                      type="text"
                      value={form.facilityName}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          facilityName: e.target.value,
                        }))
                      }
                      placeholder="مركز الشفاء الطبي"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                    />
                    {errors.facilityName && (
                      <p className="text-xs text-[#B34B42] mt-1">
                        {errors.facilityName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-governorate"
                      className="block text-xs font-bold text-[#526273] mb-1"
                    >
                      محافظة التوصيل *
                    </label>
                    <select
                      id="rfq-governorate"
                      value={form.governorate}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          governorate: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm bg-white outline-none focus:border-[#0C9B91]"
                    >
                      <option value="">اختر المحافظة</option>
                      {EGYPT_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                    {errors.governorate && (
                      <p className="text-xs text-[#B34B42] mt-1">
                        {errors.governorate}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rfq-notes"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    ملاحظات إضافية (اختياري)
                  </label>
                  <textarea
                    id="rfq-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="مثال: مطلوب فاتورة ضريبية أو توصيل خلال 48 ساعة"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                  />
                </div>

                {submitError && (
                  <p className="text-xs text-[#B34B42] font-semibold">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="submit-rfq-btn"
                  className="w-full py-3 bg-[#0C9B91] text-white text-sm font-bold rounded-lg hover:bg-[#0A847B] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'جاري إرسال الطلب...'
                    : 'إرسال طلب عرض السعر'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
