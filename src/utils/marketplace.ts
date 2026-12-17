import type {
  CategoryId,
  MarketplaceProduct,
  NewCatalogProductInput,
  ProductOffer,
  RfqBasketItem,
  RfqFormInput,
  SortOption,
  SupplierFormInput,
} from '../types/marketplace';

export const CATEGORY_LABELS: Record<Exclude<CategoryId, 'all'>, string> = {
  devices: 'الأجهزة الطبية',
  consumables: 'المستهلكات الطبية',
  surgical: 'الأدوات الجراحية',
  furniture: 'تجهيزات طبية',
  dental: 'مستلزمات الأسنان',
};

export const EGYPT_GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'الشرقية',
  'الغربية',
  'المنوفية',
  'القليوبية',
  'أسيوط',
  'أسوان',
  'الأقصر',
  'بورسعيد',
] as const;

export const SUPPLIER_TYPES = [
  'تاجر مستلزمات طبية',
  'مورد أو موزع',
  'مصنع',
  'مستورد أو وكيل',
] as const;

export function getBestOffer(product: MarketplaceProduct): ProductOffer {
  const inStockOffers = product.offers.filter((offer) => offer.inStock);
  const pool = inStockOffers.length > 0 ? inStockOffers : product.offers;
  return pool.reduce((best, current) =>
    current.priceEgp < best.priceEgp ? current : best,
  );
}

export interface FilterProductsOptions {
  category: CategoryId;
  searchTerm: string;
  governorate: string;
  sortBy: SortOption;
}

export function filterAndSortProducts(
  products: MarketplaceProduct[],
  options: FilterProductsOptions,
): MarketplaceProduct[] {
  const normalizedSearch = options.searchTerm.trim().toLowerCase();
  const normalizedGov = options.governorate.trim();

  const filtered = products.filter((product) => {
    const matchesCategory =
      options.category === 'all' || product.category === options.category;

    const matchesGovernorate =
      normalizedGov === '' ||
      normalizedGov === 'all' ||
      product.offers.some((offer) => offer.governorate === normalizedGov);

    if (!matchesCategory || !matchesGovernorate) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    const haystack = [
      product.name,
      product.sku,
      product.categoryLabel,
      product.description,
      ...product.specs,
      ...product.offers.map((offer) => `${offer.supplierName} ${offer.governorate}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedSearch);
  });

  if (options.sortBy === 'default') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    const bestA = getBestOffer(a);
    const bestB = getBestOffer(b);
    if (options.sortBy === 'price_asc') {
      return bestA.priceEgp - bestB.priceEgp;
    }
    if (options.sortBy === 'price_desc') {
      return bestB.priceEgp - bestA.priceEgp;
    }
    return bestA.moq - bestB.moq;
  });
}

export function calculateBasketTotals(items: RfqBasketItem[]): {
  lineCount: number;
  totalUnits: number;
  estimatedTotalEgp: number;
} {
  return items.reduce(
    (acc, item) => ({
      lineCount: acc.lineCount + 1,
      totalUnits: acc.totalUnits + item.quantity,
      estimatedTotalEgp: acc.estimatedTotalEgp + item.quantity * item.unitPriceEgp,
    }),
    { lineCount: 0, totalUnits: 0, estimatedTotalEgp: 0 },
  );
}

export function upsertBasketItem(
  items: RfqBasketItem[],
  product: MarketplaceProduct,
  offer: ProductOffer,
  requestedQuantity: number,
): RfqBasketItem[] {
  const safeQuantity = Math.max(offer.moq, Math.floor(requestedQuantity));
  const existingIndex = items.findIndex(
    (item) => item.productId === product.id && item.offerId === offer.id,
  );

  if (existingIndex >= 0) {
    return items.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: item.quantity + safeQuantity }
        : item,
    );
  }

  const nextItem: RfqBasketItem = {
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    offerId: offer.id,
    supplierName: offer.supplierName,
    governorate: offer.governorate,
    unitPriceEgp: offer.priceEgp,
    unit: offer.unit,
    moq: offer.moq,
    quantity: safeQuantity,
  };

  return [...items, nextItem];
}

export function updateBasketItemQuantity(
  items: RfqBasketItem[],
  productId: string,
  offerId: string,
  nextQuantity: number,
): RfqBasketItem[] {
  return items.map((item) => {
    if (item.productId !== productId || item.offerId !== offerId) {
      return item;
    }
    const clamped = Math.max(item.moq, Math.floor(nextQuantity));
    return { ...item, quantity: clamped };
  });
}

export function validateEgyptianPhone(phone: string): boolean {
  return /^01[0125][0-9]{8}$/.test(phone.trim());
}

export function validateSupplierForm(data: SupplierFormInput): {
  valid: boolean;
  errors: Partial<Record<keyof SupplierFormInput, string>>;
} {
  const errors: Partial<Record<keyof SupplierFormInput, string>> = {};

  if (data.businessName.trim().length < 2 || data.businessName.trim().length > 140) {
    errors.businessName = 'يرجى إدخال اسم النشاط التجاري (حرفان على الأقل).';
  }
  if (data.contactName.trim().length < 2 || data.contactName.trim().length > 100) {
    errors.contactName = 'يرجى إدخال اسم مسؤول التواصل.';
  }
  if (!validateEgyptianPhone(data.phone)) {
    errors.phone = 'أدخل رقم هاتف مصري صحيح مكون من 11 رقماً (يبدأ بـ 01).';
  }
  if (data.governorate.trim().length < 2) {
    errors.governorate = 'يرجى اختيار المحافظة.';
  }
  if (!SUPPLIER_TYPES.includes(data.businessType as (typeof SUPPLIER_TYPES)[number])) {
    errors.businessType = 'يرجى اختيار نوع النشاط.';
  }
  if (data.notes.trim().length > 500) {
    errors.notes = 'الملاحظات يجب ألا تتجاوز 500 حرف.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRfqForm(
  data: RfqFormInput,
  items: RfqBasketItem[],
): {
  valid: boolean;
  errors: Partial<Record<keyof RfqFormInput | 'items', string>>;
} {
  const errors: Partial<Record<keyof RfqFormInput | 'items', string>> = {};

  if (items.length === 0 || items.length > 25) {
    errors.items = 'أضف منتجاً واحداً على الأقل إلى سلة الأسعار (بحد أقصى 25 بنداً).';
  }
  if (data.buyerName.trim().length < 2 || data.buyerName.trim().length > 100) {
    errors.buyerName = 'يرجى إدخال اسم مقدم الطلب.';
  }
  if (!validateEgyptianPhone(data.buyerPhone)) {
    errors.buyerPhone = 'أدخل رقم هاتف مصري صحيح (مثال: 01012345678).';
  }
  if (data.facilityName.trim().length < 2 || data.facilityName.trim().length > 140) {
    errors.facilityName = 'يرجى إدخال اسم العيادة أو المستشفى أو المركز.';
  }
  if (data.governorate.trim().length < 2) {
    errors.governorate = 'يرجى اختيار محافظة التوصيل.';
  }
  if (data.notes.trim().length > 500) {
    errors.notes = 'الملاحظات يجب ألا تتجاوز 500 حرف.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCatalogProductForm(data: NewCatalogProductInput): {
  valid: boolean;
  errors: Partial<Record<keyof NewCatalogProductInput, string>>;
} {
  const errors: Partial<Record<keyof NewCatalogProductInput, string>> = {};
  const price = Number(data.priceEgp);
  const moq = Number(data.moq);
  const lead = Number(data.leadTimeDays);

  if (data.sku.trim().length < 2 || data.sku.trim().length > 40) {
    errors.sku = 'أدخل رمز منتج (SKU) من 2 إلى 40 حرفاً.';
  }
  if (data.name.trim().length < 2 || data.name.trim().length > 140) {
    errors.name = 'أدخل اسم المنتج (حرفان على الأقل).';
  }
  if (data.description.trim().length < 4 || data.description.trim().length > 600) {
    errors.description = 'أدخل وصفاً واضحاً للمنتج (4 أحرف على الأقل).';
  }
  if (data.supplierName.trim().length < 2 || data.supplierName.trim().length > 120) {
    errors.supplierName = 'أدخل اسم المورد أو الشركة.';
  }
  if (data.governorate.trim().length < 2) {
    errors.governorate = 'اختر المحافظة.';
  }
  if (!Number.isFinite(price) || price <= 0 || price > 5000000) {
    errors.priceEgp = 'أدخل سعراً صحيحاً بالجنيه المصري.';
  }
  if (!Number.isInteger(moq) || moq < 1 || moq > 100000) {
    errors.moq = 'أدخل أقل كمية للطلب كرقم صحيح (1 فأكثر).';
  }
  if (data.unit.trim().length < 1 || data.unit.trim().length > 40) {
    errors.unit = 'أدخل وحدة البيع (مثل: عبوة، جهاز، كرتونة).';
  }
  if (!Number.isInteger(lead) || lead < 1 || lead > 90) {
    errors.leadTimeDays = 'أدخل مدة التوريد بالأيام (من 1 إلى 90).';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function formatEgp(amount: number): string {
  return `${new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 0,
  }).format(amount)} ج.م`;
}
