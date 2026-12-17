import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from './firebase';
import { SEED_CATALOG_PRODUCTS } from './data/catalogSeed';
import {
  cancelRfqRequest,
  createCatalogProduct,
  ensureUserProfile,
  fetchPublishedCatalogProducts,
  fetchUserRfqRequests,
  fetchUserSupplierApplications,
  submitRfqRequest,
  submitSupplierApplication,
  updateSupplierApplicationStatus,
} from './services/firestoreService';
import type {
  CategoryId,
  MarketplaceProduct,
  NewCatalogProductInput,
  ProductOffer,
  RfqBasketItem,
  RfqFormInput,
  RfqRequestRecord,
  SortOption,
  SupplierApplicationRecord,
  SupplierFormInput,
} from './types/marketplace';
import {
  filterAndSortProducts,
  getBestOffer,
  updateBasketItemQuantity,
  upsertBasketItem,
} from './utils/marketplace';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { HowAndCtaSection } from './components/HowAndCtaSection';
import { Footer } from './components/Footer';
import { ProductComparisonModal } from './components/ProductComparisonModal';
import { RfqBasketDrawer } from './components/RfqBasketDrawer';
import { SupplierModal } from './components/SupplierModal';
import { WorkspaceModal } from './components/WorkspaceModal';

const LS_BASKET_KEY = 'medisouq_rfq_basket_v2';
const LS_LOCAL_RFQS_KEY = 'medisouq_local_rfqs_v2';
const LS_LOCAL_SUPPLIERS_KEY = 'medisouq_local_suppliers_v2';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AppProps {
  hideHeader?: boolean;
  hideFooter?: boolean;
}

export default function App({
  hideHeader = false,
  hideFooter = false,
}: AppProps = {}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [cloudProducts, setCloudProducts] = useState<MarketplaceProduct[]>([]);
  const [cloudRfqs, setCloudRfqs] = useState<RfqRequestRecord[]>([]);
  const [cloudSuppliers, setCloudSuppliers] = useState<SupplierApplicationRecord[]>([]);

  const [basketItems, setBasketItems] = useState<RfqBasketItem[]>(() =>
    loadJson<RfqBasketItem[]>(LS_BASKET_KEY, []),
  );
  const [localRfqs, setLocalRfqs] = useState<RfqRequestRecord[]>(() =>
    loadJson<RfqRequestRecord[]>(LS_LOCAL_RFQS_KEY, []),
  );
  const [localSuppliers, setLocalSuppliers] = useState<SupplierApplicationRecord[]>(
    () => loadJson<SupplierApplicationRecord[]>(LS_LOCAL_SUPPLIERS_KEY, []),
  );

  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGovernorate, setSelectedGovernorate] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const [inspectedProduct, setInspectedProduct] =
    useState<MarketplaceProduct | null>(null);
  const [basketOpen, setBasketOpen] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [workspaceModal, setWorkspaceModal] = useState<{
    open: boolean;
    tab: 'rfqs' | 'suppliers' | 'publish';
  }>({ open: false, tab: 'rfqs' });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  const isAdmin = Boolean(
    user?.emailVerified && user?.email === ADMIN_EMAIL,
  );

  useEffect(() => {
    try {
      localStorage.setItem(LS_BASKET_KEY, JSON.stringify(basketItems));
    } catch {
      // ignore storage quota errors
    }
  }, [basketItems]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOCAL_RFQS_KEY, JSON.stringify(localRfqs));
    } catch {
      // ignore storage quota errors
    }
  }, [localRfqs]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOCAL_SUPPLIERS_KEY, JSON.stringify(localSuppliers));
    } catch {
      // ignore storage quota errors
    }
  }, [localSuppliers]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void ensureUserProfile(currentUser).catch((err) => {
          console.error(err);
        });
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublishedCatalogProducts()
      .then((items) => {
        if (active) setCloudProducts(items);
      })
      .catch((err) => {
        if (active) setAsyncError(err instanceof Error ? err : new Error(String(err)));
      });
    return () => {
      active = false;
    };
  }, []);

  const loadUserRecords = useCallback(async (uid: string, admin: boolean) => {
    const [rfqs, suppliers] = await Promise.all([
      fetchUserRfqRequests(uid, admin),
      fetchUserSupplierApplications(uid, admin),
    ]);
    setCloudRfqs(rfqs);
    setCloudSuppliers(suppliers);
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setCloudRfqs([]);
      setCloudSuppliers([]);
      return;
    }
    loadUserRecords(user.uid, isAdmin).catch((err) => {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    });
  }, [authReady, user, isAdmin, loadUserRecords]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const allProducts = useMemo(() => {
    const seen = new Set(SEED_CATALOG_PRODUCTS.map((p) => p.id));
    const extras = cloudProducts.filter((p) => !seen.has(p.id));
    return [...extras, ...SEED_CATALOG_PRODUCTS];
  }, [cloudProducts]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(allProducts, {
        category: activeCategory,
        searchTerm,
        governorate: selectedGovernorate,
        sortBy,
      }),
    [allProducts, activeCategory, searchTerm, selectedGovernorate, sortBy],
  );

  const allRfqRequests = useMemo(
    () =>
      [...cloudRfqs, ...localRfqs].sort((a, b) => b.createdAtMs - a.createdAtMs),
    [cloudRfqs, localRfqs],
  );

  const allSupplierApplications = useMemo(
    () =>
      [...cloudSuppliers, ...localSuppliers].sort(
        (a, b) => b.createdAtMs - a.createdAtMs,
      ),
    [cloudSuppliers, localSuppliers],
  );

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setToastMessage('تم تسجيل الدخول بحساب جوجل بنجاح.');
    } catch (err) {
      console.error('Sign in failed:', err);
      setToastMessage('تعذر إتمام تسجيل الدخول. تأكد من السماح للنوافذ المنبثقة.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setToastMessage('تم تسجيل الخروج.');
  };

  const handleAddOfferToBasket = (
    product: MarketplaceProduct,
    offer: ProductOffer,
    quantity: number,
  ) => {
    setBasketItems((prev) => upsertBasketItem(prev, product, offer, quantity));
    setToastMessage(`تمت إضافة «${product.name}» إلى سلة الأسعار.`);
  };

  const handleQuickAdd = (product: MarketplaceProduct) => {
    const best = getBestOffer(product);
    handleAddOfferToBasket(product, best, best.moq);
  };

  const handleSubmitRfq = async (
    form: RfqFormInput,
  ): Promise<RfqRequestRecord> => {
    let created: RfqRequestRecord;
    if (user && user.emailVerified) {
      created = await submitRfqRequest(user.uid, form, basketItems);
      setCloudRfqs((prev) => [created, ...prev]);
    } else {
      const items = basketItems.slice(0, 25).map((item) => ({
        productId: item.productId,
        productName: item.productName,
        supplierName: item.supplierName,
        quantity: item.quantity,
        unitPriceEgp: item.unitPriceEgp,
      }));
      const estimatedTotalEgp = items.reduce(
        (sum, item) => sum + item.quantity * item.unitPriceEgp,
        0,
      );
      created = {
        id: `LOCAL-RFQ-${Date.now().toString(36).toUpperCase()}`,
        buyerName: form.buyerName.trim(),
        buyerPhone: form.buyerPhone.trim(),
        facilityName: form.facilityName.trim(),
        governorate: form.governorate.trim(),
        notes: form.notes.trim() || undefined,
        items,
        estimatedTotalEgp,
        status: 'submitted',
        ownerId: 'local',
        storageMode: 'local',
        createdAtMs: Date.now(),
      };
      setLocalRfqs((prev) => [created, ...prev]);
    }
    setBasketItems([]);
    return created;
  };

  const handleSubmitSupplierApplication = async (
    form: SupplierFormInput,
  ): Promise<SupplierApplicationRecord> => {
    if (user && user.emailVerified) {
      const created = await submitSupplierApplication(user.uid, form);
      setCloudSuppliers((prev) => [created, ...prev]);
      return created;
    }
    const localRecord: SupplierApplicationRecord = {
      id: `LOCAL-SUP-${Date.now().toString(36).toUpperCase()}`,
      businessName: form.businessName.trim(),
      contactName: form.contactName.trim(),
      phone: form.phone.trim(),
      governorate: form.governorate.trim(),
      businessType:
        form.businessType as SupplierApplicationRecord['businessType'],
      notes: form.notes.trim() || undefined,
      status: 'pending',
      ownerId: 'local',
      storageMode: 'local',
      createdAtMs: Date.now(),
    };
    setLocalSuppliers((prev) => [localRecord, ...prev]);
    return localRecord;
  };

  const handleCancelRfq = async (rfq: RfqRequestRecord) => {
    if (rfq.storageMode === 'cloud') {
      await cancelRfqRequest(rfq.id);
      setCloudRfqs((prev) =>
        prev.map((item) =>
          item.id === rfq.id ? { ...item, status: 'cancelled' } : item,
        ),
      );
    } else {
      setLocalRfqs((prev) =>
        prev.map((item) =>
          item.id === rfq.id ? { ...item, status: 'cancelled' } : item,
        ),
      );
    }
  };

  const handleAdminUpdateSupplierStatus = async (
    applicationId: string,
    status: 'approved' | 'rejected',
  ) => {
    await updateSupplierApplicationStatus(applicationId, status);
    setCloudSuppliers((prev) =>
      prev.map((item) =>
        item.id === applicationId ? { ...item, status } : item,
      ),
    );
  };

  const handlePublishProduct = async (input: NewCatalogProductInput) => {
    if (!user) return;
    const created = await createCatalogProduct(user.uid, input);
    setCloudProducts((prev) => [created, ...prev]);
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setSearchTerm('');
    setSelectedGovernorate('all');
    setSortBy('default');
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="medi-souq-app min-h-screen flex flex-col bg-[#FAFDFC] text-[#102C46]"
    >
      {!hideHeader && (
        <Header
          basketCount={basketItems.length}
          onOpenBasket={() => setBasketOpen(true)}
          onOpenWorkspace={() => setWorkspaceModal({ open: true, tab: 'rfqs' })}
        />
      )}

      <main className="flex-1">
        <HeroSection
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearchSubmit={() => {
            document.getElementById('catalog')?.scrollIntoView({
              behavior: 'smooth',
            });
          }}
          onOpenSupplierModal={() => setSupplierModalOpen(true)}
        />

        <CatalogSection
          products={filteredProducts}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          selectedGovernorate={selectedGovernorate}
          onGovernorateChange={setSelectedGovernorate}
          sortBy={sortBy}
          onSortChange={setSortBy}
          searchTerm={searchTerm}
          onResetFilters={handleResetFilters}
          onInspectProduct={setInspectedProduct}
          onQuickAdd={handleQuickAdd}
          user={user}
          onSignIn={handleSignIn}
          onOpenAddProduct={() =>
            setWorkspaceModal({ open: true, tab: 'publish' })
          }
          onOpenWorkspace={() =>
            setWorkspaceModal({ open: true, tab: 'rfqs' })
          }
          showInlineBasket={hideHeader}
          basketCount={basketItems.length}
          onOpenBasket={() => setBasketOpen(true)}
        />

        <HowAndCtaSection
          onOpenSupplierModal={() => setSupplierModalOpen(true)}
        />
      </main>

      {!hideFooter && (
        <Footer
          onOpenSupplierModal={() => setSupplierModalOpen(true)}
          onOpenWorkspace={() => setWorkspaceModal({ open: true, tab: 'rfqs' })}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-40 bg-[#102C46] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-xs font-bold"
        >
          <span>{toastMessage}</span>
          {basketItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setBasketOpen(true);
              }}
              className="text-[#4EE2D6] hover:underline cursor-pointer whitespace-nowrap"
            >
              عرض السلة
            </button>
          )}
        </div>
      )}

      <ProductComparisonModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddOfferToBasket={handleAddOfferToBasket}
      />

      <RfqBasketDrawer
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        items={basketItems}
        onUpdateQuantity={(productId, offerId, nextQty) =>
          setBasketItems((prev) =>
            updateBasketItemQuantity(prev, productId, offerId, nextQty),
          )
        }
        onRemoveItem={(productId, offerId) =>
          setBasketItems((prev) =>
            prev.filter(
              (item) =>
                !(item.productId === productId && item.offerId === offerId),
            ),
          )
        }
        onSubmitRfq={handleSubmitRfq}
        user={user}
        onSignIn={handleSignIn}
        onOpenWorkspace={() => setWorkspaceModal({ open: true, tab: 'rfqs' })}
      />

      <SupplierModal
        open={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        onSubmitApplication={handleSubmitSupplierApplication}
        user={user}
        onSignIn={handleSignIn}
        onOpenWorkspace={() =>
          setWorkspaceModal({ open: true, tab: 'suppliers' })
        }
      />

      <WorkspaceModal
        open={workspaceModal.open}
        initialTab={workspaceModal.tab}
        onClose={() => setWorkspaceModal((prev) => ({ ...prev, open: false }))}
        user={user}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        rfqRequests={allRfqRequests}
        supplierApplications={allSupplierApplications}
        onCancelRfq={handleCancelRfq}
        onAdminUpdateSupplierStatus={handleAdminUpdateSupplierStatus}
        onPublishProduct={handlePublishProduct}
      />
    </div>
  );
}
