export type CategoryId =
  | 'all'
  | 'devices'
  | 'consumables'
  | 'surgical'
  | 'furniture'
  | 'dental';

export type SortOption = 'default' | 'price_asc' | 'price_desc' | 'moq_asc';

export type VisualKind =
  | 'device'
  | 'thermometer'
  | 'gloves'
  | 'gauze'
  | 'surgical'
  | 'furniture'
  | 'dental';

export interface ProductOffer {
  id: string;
  supplierName: string;
  governorate: string;
  priceEgp: number;
  moq: number;
  unit: string;
  leadTimeDays: number;
  inStock: boolean;
  verified: boolean;
}

export interface MarketplaceProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  description: string;
  specs: string[];
  imageUrl?: string;
  fallbackKind: VisualKind;
  offers: ProductOffer[];
  isCommunityListing?: boolean;
  ownerId?: string;
}

export interface RfqBasketItem {
  productId: string;
  productName: string;
  sku: string;
  offerId: string;
  supplierName: string;
  governorate: string;
  unitPriceEgp: number;
  unit: string;
  moq: number;
  quantity: number;
}

export interface SupplierFormInput {
  businessName: string;
  contactName: string;
  phone: string;
  governorate: string;
  businessType: 'تاجر مستلزمات طبية' | 'مورد أو موزع' | 'مصنع' | 'مستورد أو وكيل' | '';
  notes: string;
}

export interface SupplierApplicationRecord {
  id: string;
  businessName: string;
  contactName: string;
  phone: string;
  governorate: string;
  businessType: 'تاجر مستلزمات طبية' | 'مورد أو موزع' | 'مصنع' | 'مستورد أو وكيل';
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  ownerId: string;
  storageMode: 'cloud' | 'local';
  createdAtMs: number;
}

export interface RfqFormInput {
  buyerName: string;
  buyerPhone: string;
  facilityName: string;
  governorate: string;
  notes: string;
}

export interface RfqLineItemPayload {
  productId: string;
  productName: string;
  supplierName: string;
  quantity: number;
  unitPriceEgp: number;
}

export interface RfqRequestRecord {
  id: string;
  buyerName: string;
  buyerPhone: string;
  facilityName: string;
  governorate: string;
  notes?: string;
  items: RfqLineItemPayload[];
  estimatedTotalEgp: number;
  status: 'submitted' | 'quoted' | 'confirmed' | 'cancelled';
  ownerId: string;
  storageMode: 'cloud' | 'local';
  createdAtMs: number;
}

export interface NewCatalogProductInput {
  sku: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  description: string;
  supplierName: string;
  governorate: string;
  priceEgp: string;
  moq: string;
  unit: string;
  leadTimeDays: string;
  inStock: boolean;
}
