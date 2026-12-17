import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBasketTotals,
  filterAndSortProducts,
  getBestOffer,
  updateBasketItemQuantity,
  upsertBasketItem,
  validateCatalogProductForm,
  validateEgyptianPhone,
  validateRfqForm,
  validateSupplierForm,
} from './marketplace';
import type { MarketplaceProduct } from '../types/marketplace';

const SAMPLE_PRODUCTS: MarketplaceProduct[] = [
  {
    id: 'bp-monitor',
    sku: 'MED-DEV-101',
    name: 'جهاز قياس ضغط الدم الرقمي',
    category: 'devices',
    categoryLabel: 'الأجهزة الطبية',
    description: 'جهاز قياس ضغط أوتوماتيكي للذراع بدقة سريرية.',
    specs: ['ذاكرة 120 قراءة', 'شاشة LCD'],
    fallbackKind: 'device',
    offers: [
      {
        id: 'off-1',
        supplierName: 'المتحدة للأجهزة الطبية',
        governorate: 'القاهرة',
        priceEgp: 1450,
        moq: 2,
        unit: 'جهاز',
        leadTimeDays: 2,
        inStock: true,
        verified: true,
      },
      {
        id: 'off-2',
        supplierName: 'النيل ميديكال',
        governorate: 'الجيزة',
        priceEgp: 1320,
        moq: 5,
        unit: 'جهاز',
        leadTimeDays: 3,
        inStock: true,
        verified: true,
      },
    ],
  },
  {
    id: 'nitrile-gloves',
    sku: 'MED-CON-201',
    name: 'قفازات فحص نتريل خالية من البودرة',
    category: 'consumables',
    categoryLabel: 'المستهلكات الطبية',
    description: 'عبوة 100 قفاز فحص طبي أزرق مقاس L.',
    specs: ['100 قفاز / عبوة', 'خالية من اللاتكس'],
    fallbackKind: 'gloves',
    offers: [
      {
        id: 'off-3',
        supplierName: 'شركة القصر للتوريدات',
        governorate: 'القاهرة',
        priceEgp: 245,
        moq: 10,
        unit: 'عبوة',
        leadTimeDays: 1,
        inStock: true,
        verified: true,
      },
    ],
  },
];

test('getBestOffer picks lowest-priced in-stock offer', () => {
  const best = getBestOffer(SAMPLE_PRODUCTS[0]);
  assert.equal(best.id, 'off-2');
  assert.equal(best.priceEgp, 1320);
});

test('filterAndSortProducts filters by category, governorate, search term, and sorts by price', () => {
  const byCategory = filterAndSortProducts(SAMPLE_PRODUCTS, {
    category: 'consumables',
    searchTerm: '',
    governorate: 'all',
    sortBy: 'default',
  });
  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].id, 'nitrile-gloves');

  const bySearch = filterAndSortProducts(SAMPLE_PRODUCTS, {
    category: 'all',
    searchTerm: 'ضغط',
    governorate: 'الجيزة',
    sortBy: 'price_asc',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'bp-monitor');

  const sortedAsc = filterAndSortProducts(SAMPLE_PRODUCTS, {
    category: 'all',
    searchTerm: '',
    governorate: 'all',
    sortBy: 'price_asc',
  });
  assert.equal(sortedAsc[0].id, 'nitrile-gloves');
});

test('upsertBasketItem enforces MOQ and accumulates quantities for matching offer', () => {
  const product = SAMPLE_PRODUCTS[0];
  const offer = product.offers[1]; // moq 5, price 1320
  let basket = upsertBasketItem([], product, offer, 1);
  assert.equal(basket[0].quantity, 5);

  basket = upsertBasketItem(basket, product, offer, 5);
  assert.equal(basket[0].quantity, 10);

  basket = updateBasketItemQuantity(basket, product.id, offer.id, 2);
  assert.equal(basket[0].quantity, 5);

  const totals = calculateBasketTotals(basket);
  assert.equal(totals.lineCount, 1);
  assert.equal(totals.totalUnits, 5);
  assert.equal(totals.estimatedTotalEgp, 6600);
});

test('validateEgyptianPhone rejects malformed numbers and accepts valid 11-digit numbers', () => {
  assert.equal(validateEgyptianPhone('01012345678'), true);
  assert.equal(validateEgyptianPhone('01598765432'), true);
  assert.equal(validateEgyptianPhone('01312345678'), false);
  assert.equal(validateEgyptianPhone('010123'), false);
});

test('validateSupplierForm enforces required fields and phone format', () => {
  const invalid = validateSupplierForm({
    businessName: '',
    contactName: 'أحمد',
    phone: '123',
    governorate: '',
    businessType: '',
    notes: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.businessName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.governorate);
  assert.ok(invalid.errors.businessType);

  const valid = validateSupplierForm({
    businessName: 'شركة النيل للمستلزمات',
    contactName: 'أحمد علي',
    phone: '01012345678',
    governorate: 'القاهرة',
    businessType: 'مورد أو موزع',
    notes: 'متاح شحن لجميع المحافظات',
  });
  assert.equal(valid.valid, true);
});

test('validateRfqForm requires non-empty basket and valid buyer details', () => {
  const product = SAMPLE_PRODUCTS[1];
  const basket = upsertBasketItem([], product, product.offers[0], 10);

  const emptyBasketRes = validateRfqForm(
    {
      buyerName: 'د. سارة محمد',
      buyerPhone: '01234567890',
      facilityName: 'عيادة الشفاء',
      governorate: 'القاهرة',
      notes: '',
    },
    [],
  );
  assert.equal(emptyBasketRes.valid, false);
  assert.ok(emptyBasketRes.errors.items);

  const validRes = validateRfqForm(
    {
      buyerName: 'د. سارة محمد',
      buyerPhone: '01234567890',
      facilityName: 'عيادة الشفاء',
      governorate: 'القاهرة',
      notes: '',
    },
    basket,
  );
  assert.equal(validRes.valid, true);
});

test('validateCatalogProductForm checks numeric price, MOQ, and lead time', () => {
  const bad = validateCatalogProductForm({
    sku: 'A',
    name: '',
    category: 'devices',
    description: 'ق',
    supplierName: '',
    governorate: '',
    priceEgp: '0',
    moq: '0',
    unit: '',
    leadTimeDays: '0',
    inStock: true,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.sku);
  assert.ok(bad.errors.priceEgp);
  assert.ok(bad.errors.moq);
  assert.ok(bad.errors.leadTimeDays);
});
