import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  SupplierApplicationRecord,
  SupplierFormInput,
} from '../types/marketplace';
import {
  EGYPT_GOVERNORATES,
  SUPPLIER_TYPES,
  validateSupplierForm,
} from '../utils/marketplace';

interface SupplierModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitApplication: (
    form: SupplierFormInput,
  ) => Promise<SupplierApplicationRecord>;
  user: User | null;
  onSignIn: () => void;
  onOpenWorkspace: () => void;
}

const INITIAL_FORM: SupplierFormInput = {
  businessName: '',
  contactName: '',
  phone: '',
  governorate: '',
  businessType: '',
  notes: '',
};

export const SupplierModal: React.FC<SupplierModalProps> = ({
  open,
  onClose,
  onSubmitApplication,
  user,
  onSignIn,
  onOpenWorkspace,
}) => {
  const [form, setForm] = useState<SupplierFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SupplierFormInput, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] =
    useState<SupplierApplicationRecord | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateSupplierForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const created = await onSubmitApplication(form);
      setSubmittedRecord(created);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر حفظ طلب المورد.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedRecord(null);
    setSubmitError('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#102C46]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supplier-modal-title"
    >
      <div className="bg-white border border-[#DCE7EA] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-bold text-[#0C9B91] mb-1">
              انضم إلى شبكة الموردين
            </p>
            <h2
              id="supplier-modal-title"
              className="text-xl font-extrabold text-[#102C46]"
            >
              تسجيل نشاط تجاري كمورد
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق نافذة تسجيل المورد"
            className="w-9 h-9 rounded-lg bg-[#F4F8F9] text-[#526273] hover:text-[#102C46] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedRecord ? (
          <div
            data-testid="supplier-confirmation"
            className="bg-[#F2FAFA] border border-[#B9DCD8] rounded-xl p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-[#0C9B91]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-extrabold text-[#102C46]">
                تم تسجيل طلب الانضمام كمورد
              </h3>
            </div>
            <p className="text-xs text-[#526273] leading-relaxed">
              تم حفظ بيانات <b>{submittedRecord.businessName}</b> (
              {submittedRecord.governorate}) بحالة <b>قيد المراجعة</b>.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenWorkspace();
                }}
                className="px-4 py-2 bg-[#0C9B91] text-white text-xs font-bold rounded-lg hover:bg-[#0A847B] cursor-pointer"
              >
                عرض طلباتي
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 border border-[#DCE7EA] bg-white text-xs font-bold text-[#102C46] rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <>
            {!user && (
              <div className="mb-4 p-3 rounded-xl border border-[#D4E6E5] bg-[#F5FAFA] flex items-center justify-between gap-3">
                <p className="text-xs text-[#526273]">
                  سجّل الدخول بحساب جوجل لحفظ طلبك في قاعدة البيانات ونشر منتجاتك مباشرة.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#B9DCD8] text-xs font-bold text-[#0C9B91] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  دخول بجوجل
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div>
                <label
                  htmlFor="sup-business"
                  className="block text-xs font-bold text-[#526273] mb-1"
                >
                  اسم النشاط التجاري *
                </label>
                <input
                  id="sup-business"
                  type="text"
                  value={form.businessName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      businessName: e.target.value,
                    }))
                  }
                  placeholder="اسم المحل أو الشركة"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                />
                {errors.businessName && (
                  <p className="text-xs text-[#B34B42] mt-1">
                    {errors.businessName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sup-contact"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    اسم مسؤول التواصل *
                  </label>
                  <input
                    id="sup-contact"
                    type="text"
                    value={form.contactName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        contactName: e.target.value,
                      }))
                    }
                    placeholder="الاسم الكامل"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                  />
                  {errors.contactName && (
                    <p className="text-xs text-[#B34B42] mt-1">
                      {errors.contactName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="sup-phone"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    رقم الهاتف *
                  </label>
                  <input
                    id="sup-phone"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="01012345678"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm font-mono-tabular outline-none focus:border-[#0C9B91]"
                  />
                  {errors.phone && (
                    <p className="text-xs text-[#B34B42] mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sup-gov"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    المحافظة *
                  </label>
                  <select
                    id="sup-gov"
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

                <div>
                  <label
                    htmlFor="sup-type"
                    className="block text-xs font-bold text-[#526273] mb-1"
                  >
                    نوع النشاط *
                  </label>
                  <select
                    id="sup-type"
                    value={form.businessType}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        businessType: e.target
                          .value as SupplierFormInput['businessType'],
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE7EA] text-sm bg-white outline-none focus:border-[#0C9B91]"
                  >
                    <option value="">اختر النشاط</option>
                    {SUPPLIER_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors.businessType && (
                    <p className="text-xs text-[#B34B42] mt-1">
                      {errors.businessType}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sup-notes"
                  className="block text-xs font-bold text-[#526273] mb-1"
                >
                  أبرز الأصناف المتاحة لديكم (اختياري)
                </label>
                <textarea
                  id="sup-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="مثال: مستهلكات طبية، أجهزة قياس ضغط، أدوات تعقيم"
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
                data-testid="submit-supplier-btn"
                className="w-full py-3 bg-[#0C9B91] text-white text-sm font-bold rounded-lg hover:bg-[#0A847B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'جاري حفظ البيانات...' : 'إرسال طلب الانضمام كمورد'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
