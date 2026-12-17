import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  MarketplaceProduct,
  NewCatalogProductInput,
  RfqBasketItem,
  RfqFormInput,
  RfqRequestRecord,
  SupplierApplicationRecord,
  SupplierFormInput,
} from '../types/marketplace';
import { CATEGORY_LABELS } from '../utils/marketplace';

function tsToMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val) {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const displayName = (user.displayName || user.email?.split('@')[0] || 'مستخدم')
      .trim()
      .slice(0, 100);
    const email = (user.email || '').trim().slice(0, 160);

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        role: 'buyer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublishedCatalogProducts(): Promise<MarketplaceProduct[]> {
  const path = 'catalog_products';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      limit(40),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const category = (data.category as MarketplaceProduct['category']) || 'devices';
      return {
        id: docSnap.id,
        sku: String(data.sku || ''),
        name: String(data.name || ''),
        category,
        categoryLabel: CATEGORY_LABELS[category] || 'مستلزمات طبية',
        description: String(data.description || ''),
        specs: [
          `الوحدة: ${String(data.unit || 'قطعة')}`,
          `أقل كمية للطلب: ${Number(data.moq || 1)}`,
          `مدة التوريد: ${Number(data.leadTimeDays || 2)} أيام`,
        ],
        fallbackKind:
          category === 'devices'
            ? 'device'
            : category === 'consumables'
              ? 'gauze'
              : category === 'surgical'
                ? 'surgical'
                : category === 'furniture'
                  ? 'furniture'
                  : 'dental',
        isCommunityListing: true,
        ownerId: String(data.ownerId || ''),
        offers: [
          {
            id: `offer_${docSnap.id}`,
            supplierName: String(data.supplierName || ''),
            governorate: String(data.governorate || 'القاهرة'),
            priceEgp: Number(data.priceEgp || 0),
            moq: Number(data.moq || 1),
            unit: String(data.unit || 'قطعة'),
            leadTimeDays: Number(data.leadTimeDays || 2),
            inStock: Boolean(data.inStock),
            verified: true,
          },
        ],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCatalogProduct(
  uid: string,
  input: NewCatalogProductInput,
): Promise<MarketplaceProduct> {
  const path = 'catalog_products';
  const docRef = doc(collection(db, path));
  const payload = {
    sku: input.sku.trim().slice(0, 40),
    name: input.name.trim().slice(0, 140),
    category: input.category,
    description: input.description.trim().slice(0, 600),
    supplierName: input.supplierName.trim().slice(0, 120),
    governorate: input.governorate.trim().slice(0, 60),
    priceEgp: Number(input.priceEgp),
    moq: Math.floor(Number(input.moq)),
    unit: input.unit.trim().slice(0, 40),
    leadTimeDays: Math.floor(Number(input.leadTimeDays)),
    inStock: Boolean(input.inStock),
    isPublished: true,
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }

  return {
    id: docRef.id,
    sku: payload.sku,
    name: payload.name,
    category: payload.category,
    categoryLabel: CATEGORY_LABELS[payload.category],
    description: payload.description,
    specs: [
      `الوحدة: ${payload.unit}`,
      `أقل كمية للطلب: ${payload.moq}`,
      `مدة التوريد: ${payload.leadTimeDays} أيام`,
    ],
    fallbackKind:
      payload.category === 'devices'
        ? 'device'
        : payload.category === 'consumables'
          ? 'gauze'
          : payload.category === 'surgical'
            ? 'surgical'
            : payload.category === 'furniture'
              ? 'furniture'
              : 'dental',
    isCommunityListing: true,
    ownerId: uid,
    offers: [
      {
        id: `offer_${docRef.id}`,
        supplierName: payload.supplierName,
        governorate: payload.governorate,
        priceEgp: payload.priceEgp,
        moq: payload.moq,
        unit: payload.unit,
        leadTimeDays: payload.leadTimeDays,
        inStock: payload.inStock,
        verified: true,
      },
    ],
  };
}

export async function submitSupplierApplication(
  uid: string,
  form: SupplierFormInput,
): Promise<SupplierApplicationRecord> {
  const path = 'supplier_applications';
  const docRef = doc(collection(db, path));
  const businessType = form.businessType as SupplierApplicationRecord['businessType'];
  const notes = form.notes.trim().slice(0, 500);

  const payload: Record<string, unknown> = {
    businessName: form.businessName.trim().slice(0, 140),
    contactName: form.contactName.trim().slice(0, 100),
    phone: form.phone.trim(),
    governorate: form.governorate.trim().slice(0, 60),
    businessType,
    status: 'pending',
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (notes.length > 0) {
    payload.notes = notes;
  }

  try {
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }

  return {
    id: docRef.id,
    businessName: String(payload.businessName),
    contactName: String(payload.contactName),
    phone: String(payload.phone),
    governorate: String(payload.governorate),
    businessType,
    notes: notes || undefined,
    status: 'pending',
    ownerId: uid,
    storageMode: 'cloud',
    createdAtMs: Date.now(),
  };
}

export async function fetchUserSupplierApplications(
  uid: string,
  isAdmin: boolean,
): Promise<SupplierApplicationRecord[]> {
  const path = 'supplier_applications';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(40))
      : query(collection(db, path), where('ownerId', '==', uid), limit(30));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          businessName: String(d.businessName || ''),
          contactName: String(d.contactName || ''),
          phone: String(d.phone || ''),
          governorate: String(d.governorate || ''),
          businessType: d.businessType as SupplierApplicationRecord['businessType'],
          notes: d.notes ? String(d.notes) : undefined,
          status: (d.status as SupplierApplicationRecord['status']) || 'pending',
          ownerId: String(d.ownerId || ''),
          storageMode: 'cloud' as const,
          createdAtMs: tsToMillis(d.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSupplierApplicationStatus(
  applicationId: string,
  status: 'approved' | 'rejected',
): Promise<void> {
  const path = `supplier_applications/${applicationId}`;
  try {
    await updateDoc(doc(db, 'supplier_applications', applicationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitRfqRequest(
  uid: string,
  form: RfqFormInput,
  items: RfqBasketItem[],
): Promise<RfqRequestRecord> {
  const path = 'rfq_requests';
  const docRef = doc(collection(db, path));
  const boundedItems = items.slice(0, 25).map((item) => ({
    productId: item.productId.slice(0, 80),
    productName: item.productName.slice(0, 140),
    supplierName: item.supplierName.slice(0, 120),
    quantity: Math.max(1, Math.floor(item.quantity)),
    unitPriceEgp: Number(item.unitPriceEgp),
  }));

  const estimatedTotalEgp = boundedItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceEgp,
    0,
  );
  const notes = form.notes.trim().slice(0, 500);

  const payload: Record<string, unknown> = {
    buyerName: form.buyerName.trim().slice(0, 100),
    buyerPhone: form.buyerPhone.trim(),
    facilityName: form.facilityName.trim().slice(0, 140),
    governorate: form.governorate.trim().slice(0, 60),
    items: boundedItems,
    estimatedTotalEgp,
    status: 'submitted',
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (notes.length > 0) {
    payload.notes = notes;
  }

  try {
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }

  return {
    id: docRef.id,
    buyerName: String(payload.buyerName),
    buyerPhone: String(payload.buyerPhone),
    facilityName: String(payload.facilityName),
    governorate: String(payload.governorate),
    notes: notes || undefined,
    items: boundedItems,
    estimatedTotalEgp,
    status: 'submitted',
    ownerId: uid,
    storageMode: 'cloud',
    createdAtMs: Date.now(),
  };
}

export async function fetchUserRfqRequests(
  uid: string,
  isAdmin: boolean,
): Promise<RfqRequestRecord[]> {
  const path = 'rfq_requests';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(40))
      : query(collection(db, path), where('ownerId', '==', uid), limit(30));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          buyerName: String(d.buyerName || ''),
          buyerPhone: String(d.buyerPhone || ''),
          facilityName: String(d.facilityName || ''),
          governorate: String(d.governorate || ''),
          notes: d.notes ? String(d.notes) : undefined,
          items: Array.isArray(d.items) ? d.items : [],
          estimatedTotalEgp: Number(d.estimatedTotalEgp || 0),
          status: (d.status as RfqRequestRecord['status']) || 'submitted',
          ownerId: String(d.ownerId || ''),
          storageMode: 'cloud' as const,
          createdAtMs: tsToMillis(d.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelRfqRequest(rfqId: string): Promise<void> {
  const path = `rfq_requests/${rfqId}`;
  try {
    await updateDoc(doc(db, 'rfq_requests', rfqId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
