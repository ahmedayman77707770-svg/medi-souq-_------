import React, { useState } from 'react';
import { LogIn, LogOut, Plus, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  NewCatalogProductInput,
  RfqRequestRecord,
  SupplierApplicationRecord,
} from '../types/marketplace';
import {
  CATEGORY_LABELS,
  EGYPT_GOVERNORATES,
  formatEgp,
  validateCatalogProductForm,
} from '../utils/marketplace';

interface WorkspaceModalProps {
  open: boolean;
  initialTab?: 'rfqs' | 'suppliers' | 'publish';
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  rfqRequests: RfqRequestRecord[];
  supplierApplications: SupplierApplicationRecord[];
  onCancelRfq: (rfq: RfqRequestRecord) => Promise<void>;
  onAdminUpdateSupplierStatus: (
    applicationId: string,
    status: 'approved' | 'rejected',
  ) => Promise<void>;
  onPublishProduct: (input: NewCatalogProductInput) => Promise<void>;
}

const INITIAL_PRODUCT_FORM: NewCatalogProductInput = {
  sku: '',
  name: '',
  category: 'devices',
  description: '',
  supplierName: '',
  governorate: 'القاهرة',
  priceEgp: '',
  moq: '1',
  unit: 'قطعة',
  leadTimeDays: '2',
  inStock: true,
};

const RFQ_STATUS_LABELS: Record<RfqRequestRecord['status'], string> = {
  submitted: 'قيد المراجعة',
  quoted: 'تم التسعير',
  confirmed: 'مؤكد',
  cancelled: 'ملغي',
};

const SUPPLIER_STATUS_LABELS: Record<
  SupplierApplicationRecord['status'],
  string
> = {
  pending: 'قيد المراجعة',
  approved: 'معتمد',
  rejected: 'مرفوض',
};

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  open,
  initialTab = 'rfqs',
  onClose,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  rfqRequests,
  supplierApplications,
  onCancelRfq,
  onAdminUpdateSupplierStatus,
  onPublishProduct,
}) => {
  const [activeTab, setActiveTab] = useState<'rfqs' | 'suppliers' | 'publish'>(
    initialTab,
  );
  const [productForm, setProductForm] =
    useState<NewCatalogProductInput>(INITIAL_PRODUCT_FORM);
  const [productErrors, setProductErrors] = useState<
    Partial<Record<keyof NewCatalogProductInput, string>>
  >({});
  const [publishing, setPublishing] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState('');

  React.useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setPublishFeedback('');
    }
  }, [open, initialTab]);

  if (!open) return null;

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishFeedback('');
    const validation = validateCatalogProductForm(productForm);
    if (!validation.valid) {
      setProductErrors(validation.errors);
      return;
    }

    setProductErrors({});
    setPublishing(true);
    try {
      await onPublishProduct(productForm);
      setProductForm(INITIAL_PRODUCT_FORM);
      setPublishFeedback('تم نشر المنتج بنجاح وإضافته إلى الكتالوج العام.');
    } catch (err) {
      setPublishFeedback(
        err instanceof Error ? err.message : 'تعذر نشر المنتج.',
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#102C46]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-modal-title"
    >
      <div className="bg-white border border-[#DCE7EA] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4EEEF] flex items-center justify-between gap-4">
          <div>
            <h2
              id="workspace-modal-title"
              className="text-lg font-extrabold text-[#102C46]"
            >
              طلباتي وبوابة المورد
            </h2>
            <p className="text-xs text-[#526273]">
              {user
                ? `مسجل الدخول: ${user.displayName || user.email}${isAdmin ? ' (إدارة المنصة)' : ''}`
                : 'وضع التصفح المحلي — سجّل الدخول للمزامنة السحابية'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE7EA] text-xs font-bold text-[#526273] hover:text-[#102C46] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0C9B91] text-white text-xs font-bold hover:bg-[#0A847B] cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>تسجيل الدخول بحساب جوجل</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة طلباتي"
              className="w-9 h-9 rounded-lg bg-[#F4F8F9] text-[#526273] hover:text-[#102C46] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-6 pt-3 border-b border-[#E4EEEF] flex items-center gap-2 bg-[#FAFDFC]">
          <button
            type="button"
            onClick={() => setActiveTab('rfqs')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'rfqs'
                ? 'border-[#0C9B91] text-[#0C9B91]'
                : 'border-transparent text-[#526273] hover:text-[#102C46]'
            }`}
          >
            طلبات عروض الأسعار ({rfqRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('suppliers')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'suppliers'
                ? 'border-[#0C9B91] text-[#0C9B91]'
                : 'border-transparent text-[#526273] hover:text-[#102C46]'
            }`}
          >
            طلبات تسجيل الموردين ({supplierApplications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('publish')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'publish'
                ? 'border-[#0C9B91] text-[#0C9B91]'
                : 'border-transparent text-[#526273] hover:text-[#102C46]'
            }`}
          >
            إضافة منتج للكتالوج
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'rfqs' && (
            <div className="space-y-3" data-testid="workspace-rfqs-list">
              {rfqRequests.length === 0 ? (
                <p className="text-center text-sm text-[#526273] py-10">
                  لم تقم بإرسال أي طلبات عروض أسعار بعد.
                </p>
              ) : (
                rfqRequests.map((rfq) => (
                  <div
                    key={rfq.id}
                    className="p-4 rounded-xl border border-[#E4EEEF] bg-[#FAFDFC] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-[#102C46]">
                          {rfq.facilityName}
                        </span>
                        <span className="text-xs text-[#526273] mr-2">
                          · {rfq.governorate} ·{' '}
                          <span className="font-mono-tabular">{rfq.id}</span>
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#0C9B91]">
                        {RFQ_STATUS_LABELS[rfq.status]}
                      </span>
                    </div>

                    <div className="text-xs text-[#526273] space-y-1">
                      {rfq.items.map((item, idx) => (
                        <div
                          key={`${rfq.id}-${idx}`}
                          className="flex items-center justify-between"
                        >
                          <span>
                            {item.productName} ({item.supplierName}) ×{' '}
                            <span className="tabular-nums">{item.quantity}</span>
                          </span>
                          <span className="tabular-nums font-semibold text-[#102C46]">
                            {formatEgp(item.quantity * item.unitPriceEgp)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#E6EFF1] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#102C46] tabular-nums">
                        الإجمالي: {formatEgp(rfq.estimatedTotalEgp)}
                      </span>
                      {rfq.status === 'submitted' && (
                        <button
                          type="button"
                          onClick={() => void onCancelRfq(rfq)}
                          className="text-xs font-bold text-[#B34B42] hover:underline cursor-pointer"
                        >
                          إلغاء الطلب
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'suppliers' && (
            <div className="space-y-3" data-testid="workspace-suppliers-list">
              {supplierApplications.length === 0 ? (
                <p className="text-center text-sm text-[#526273] py-10">
                  لا توجد طلبات انضمام موردين مسجلة حالياً.
                </p>
              ) : (
                supplierApplications.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-xl border border-[#E4EEEF] bg-[#FAFDFC] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#102C46]">
                          {app.businessName}
                        </h3>
                        <p className="text-xs text-[#526273]">
                          {app.businessType} · {app.governorate} ·{' '}
                          <span className="font-mono-tabular">{app.phone}</span>
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#0C9B91]">
                        {SUPPLIER_STATUS_LABELS[app.status]}
                      </span>
                    </div>

                    {app.notes && (
                      <p className="text-xs text-[#526273]">{app.notes}</p>
                    )}

                    {isAdmin &&
                      app.storageMode === 'cloud' &&
                      app.status === 'pending' && (
                        <div className="pt-2 border-t border-[#E6EFF1] flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void onAdminUpdateSupplierStatus(
                                app.id,
                                'approved',
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#0C9B91] text-white text-xs font-bold cursor-pointer"
                          >
                            اعتماد المورد
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onAdminUpdateSupplierStatus(
                                app.id,
                                'rejected',
                              )
                            }
                            className="px-3 py-1.5 rounded-lg border border-[#DCE7EA] text-xs font-bold text-[#B34B42] cursor-pointer"
                          >
                            رفض
                          </button>
                        </div>
                      )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'publish' && (
            <div>
              {!user ? (
                <div className="text-center py-10 space-y-3">
                  <p className="text-sm font-bold text-[#102C46]">
                    سجّل الدخول بحساب جوجل لإضافة منتج جديد إلى الكتالوج العام
                  </p>
                  <p className="text-xs text-[#526273]">
                    تُحفظ المنتجات المضافة في قاعدة بيانات المنصة وتظهر مباشرة للمشترين.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0C9B91] text-white text-xs font-bold rounded-lg hover:bg-[#0A847B] cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>تسجيل الدخول بحساب جوجل</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handlePublishSubmit}
                  noValidate
                  className="space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="pub-name"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        اسم المنتج *
                      </label>
                      <input
                        id="pub-name"
                        type="text"
                        value={productForm.name}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="مثال: جهاز نبض أكسجين بالأصبع"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                      />
                      {productErrors.name && (
                        <p className="text-xs text-[#B34B42] mt-1">
                          {productErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pub-sku"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        رمز المنتج (SKU) *
                      </label>
                      <input
                        id="pub-sku"
                        type="text"
                        value={productForm.sku}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, sku: e.target.value }))
                        }
                        placeholder="MS-DEV-901"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#DCE7EA] text-sm font-mono-tabular outline-none focus:border-[#0C9B91]"
                      />
                      {productErrors.sku && (
                        <p className="text-xs text-[#B34B42] mt-1">
                          {productErrors.sku}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="pub-category"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        القسم *
                      </label>
                      <select
                        id="pub-category"
                        value={productForm.category}
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            category: e.target
                              .value as NewCatalogProductInput['category'],
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE7EA] text-sm bg-white outline-none focus:border-[#0C9B91]"
                      >
                        {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
                          <option key={id} value={id}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="pub-supplier"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        اسم المورد / الشركة *
                      </label>
                      <input
                        id="pub-supplier"
                        type="text"
                        value={productForm.supplierName}
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            supplierName: e.target.value,
                          }))
                        }
                        placeholder="شركة النيل الطبية"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                      />
                      {productErrors.supplierName && (
                        <p className="text-xs text-[#B34B42] mt-1">
                          {productErrors.supplierName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pub-gov"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        المحافظة *
                      </label>
                      <select
                        id="pub-gov"
                        value={productForm.governorate}
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            governorate: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE7EA] text-sm bg-white outline-none focus:border-[#0C9B91]"
                      >
                        {EGYPT_GOVERNORATES.map((gov) => (
                          <option key={gov} value={gov}>
                            {gov}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label
                        htmlFor="pub-price"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        السعر (ج.م) *
                      </label>
                      <input
                        id="pub-price"
                        type="number"
                        min="1"
                        value={productForm.priceEgp}
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            priceEgp: e.target.value,
                          }))
                        }
                        placeholder="450"
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE7EA] text-sm tabular-nums outline-none focus:border-[#0C9B91]"
                      />
                      {productErrors.priceEgp && (
                        <p className="text-xs text-[#B34B42] mt-1">
                          {productErrors.priceEgp}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pub-moq"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        أقل كمية *
                      </label>
                      <input
                        id="pub-moq"
                        type="number"
                        min="1"
                        value={productForm.moq}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, moq: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE7EA] text-sm tabular-nums outline-none focus:border-[#0C9B91]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pub-unit"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        الوحدة *
                      </label>
                      <input
                        id="pub-unit"
                        type="text"
                        value={productForm.unit}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, unit: e.target.value }))
                        }
                        placeholder="جهاز / عبوة"
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pub-lead"
                        className="block text-xs font-bold text-[#526273] mb-1"
                      >
                        التوريد (أيام) *
                      </label>
                      <input
                        id="pub-lead"
                        type="number"
                        min="1"
                        max="90"
                        value={productForm.leadTimeDays}
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            leadTimeDays: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE7EA] text-sm tabular-nums outline-none focus:border-[#0C9B91]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pub-desc"
                      className="block text-xs font-bold text-[#526273] mb-1"
                    >
                      وصف المنتج والمواصفات *
                    </label>
                    <textarea
                      id="pub-desc"
                      rows={2}
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="اذكر المواصفات الأساسية والاستخدام الطبي..."
                      className="w-full px-3.5 py-2 rounded-lg border border-[#DCE7EA] text-sm outline-none focus:border-[#0C9B91]"
                    />
                    {productErrors.description && (
                      <p className="text-xs text-[#B34B42] mt-1">
                        {productErrors.description}
                      </p>
                    )}
                  </div>

                  {publishFeedback && (
                    <p className="text-xs font-bold text-[#0C9B91]">
                      {publishFeedback}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={publishing}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#102C46] text-white text-sm font-bold rounded-lg hover:bg-[#193F63] disabled:opacity-60 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {publishing
                        ? 'جاري النشر...'
                        : 'نشر العرض في الكتالوج العام'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
