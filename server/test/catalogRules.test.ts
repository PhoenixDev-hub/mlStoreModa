import { describe, expect, it } from 'vitest';
import { discountPercent, effectivePrice } from '../src/catalog/pricing.js';
import { filterAndSort, type Candidate } from '../src/catalog/productFilter.js';
import { compareSizes } from '../src/catalog/sizes.js';
import { isLowStock, isNewProduct, isSoldOut } from '../src/catalog/stock.js';
import { isVisible } from '../src/content/visibility.js';

const START = new Date('2026-01-10T00:00:00Z');
const END = new Date('2026-01-20T00:00:00Z');
const sale = {
  priceCents: 1000,
  promoPriceCents: 667,
  promoStartsAt: START,
  promoEndsAt: END,
};

function candidate(id: string, overrides: Partial<Candidate> = {}): Candidate {
  return {
    id,
    name: id,
    description: '',
    categoryId: 'c1',
    isFeatured: false,
    createdAt: START,
    priceCents: 1000,
    promoPriceCents: null,
    promoStartsAt: null,
    promoEndsAt: null,
    variants: [{ size: 'M', color: 'Azul', colorHex: null, stock: 1 }],
    collections: [],
    ...overrides,
  };
}

describe('promotion', () => {
  it.each([
    ['before it starts', new Date(START.getTime() - 1), 1000],
    ['at the start', START, 667],
    ['just before the end', new Date(END.getTime() - 1), 667],
    ['at the end', END, 1000],
  ])('uses the right price %s', (_, now, expected) => {
    expect(effectivePrice(sale, now)).toBe(expected);
  });

  it('rounds the discount down', () => {
    expect(discountPercent(sale, START)).toBe(33);
    expect(discountPercent(sale, END)).toBeNull();
  });
});

describe('stock and badges', () => {
  const stock = (...values: number[]) => values.map((value) => ({ stock: value }));

  it('detects sold out and low stock by total', () => {
    expect(isSoldOut(stock(0, 0))).toBe(true);
    expect(isLowStock(stock(1, 1), 3)).toBe(true);
    expect(isLowStock(stock(2, 1), 3)).toBe(false);
    expect(isLowStock(stock(0), 3)).toBe(false);
  });

  it('marks recent or flagged products as new', () => {
    const product = { isNew: false, createdAt: START };

    expect(isNewProduct(product, 15, END)).toBe(true);
    expect(isNewProduct(product, 5, END)).toBe(false);
    expect(isNewProduct({ ...product, isNew: true }, 0, END)).toBe(true);
  });

  it('sorts sizes by the clothing scale', () => {
    expect(['G', 'P', 'GG', 'M'].sort(compareSizes)).toEqual(['P', 'M', 'G', 'GG']);
    expect(['42', '38', '40'].sort(compareSizes)).toEqual(['38', '40', '42']);
  });
});

describe('filterAndSort', () => {
  const items = [
    candidate('Calça', { priceCents: 900 }),
    candidate('Blusa', sale),
    candidate('Saia', {
      variants: [{ size: 'M', color: 'Azul', colorHex: null, stock: 0 }],
    }),
  ];
  const ids = (found: Candidate[]) => found.map((item) => item.id);

  it('searches ignoring accents and case', () => {
    const found = filterAndSort(items, { search: 'CALCA' }, 'name', START);

    expect(ids(found)).toEqual(['Calça']);
  });

  it('ignores sold out variants when filtering by size', () => {
    const found = filterAndSort(items, { size: 'm' }, 'name', START);

    expect(ids(found)).toEqual(['Blusa', 'Calça']);
  });

  it('filters and sorts by the price charged today', () => {
    expect(ids(filterAndSort(items, { maxPrice: 700 }, 'name', START))).toEqual([
      'Blusa',
    ]);
    expect(ids(filterAndSort(items, { maxPrice: 700 }, 'name', END))).toEqual([]);
    expect(ids(filterAndSort(items, {}, 'price_asc', START))[0]).toBe('Blusa');
  });
});

describe('scheduled content', () => {
  const item = { isActive: true, startsAt: START, endsAt: END };

  it('is visible only inside its period', () => {
    expect(isVisible(item, START)).toBe(true);
    expect(isVisible(item, END)).toBe(false);
    expect(isVisible({ ...item, isActive: false }, START)).toBe(false);
  });
});
