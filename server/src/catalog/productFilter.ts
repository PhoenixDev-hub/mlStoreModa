import { activeSalePrice, effectivePrice, type PriceFields } from './pricing.js';

export const SORT_OPTIONS = [
  'newest',
  'price_asc',
  'price_desc',
  'name',
  'featured',
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export interface Candidate extends PriceFields {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  isFeatured: boolean;
  createdAt: Date;
  variants: { size: string; color: string; colorHex: string | null; stock: number }[];
  collections: { collectionId: string }[];
}

export interface Filters {
  search?: string | undefined;
  categoryId?: string | undefined;
  collectionId?: string | undefined;
  size?: string | undefined;
  color?: string | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  onSale?: boolean | undefined;
  featured?: boolean | undefined;
}

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

function matchesText(item: Candidate, search: string): boolean {
  const haystack = normalize(`${item.name} ${item.description}`);
  return normalize(search)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

function matchesVariant(item: Candidate, { size, color }: Filters): boolean {
  if (!size && !color) return true;
  return item.variants.some(
    (variant) =>
      variant.stock > 0 &&
      (!size || normalize(variant.size) === normalize(size)) &&
      (!color || normalize(variant.color) === normalize(color)),
  );
}

function matchesPrice(item: Candidate, filters: Filters, now: Date): boolean {
  const price = effectivePrice(item, now);
  if (filters.onSale && activeSalePrice(item, now) === null) return false;
  if (filters.minPrice !== undefined && price < filters.minPrice) return false;
  return filters.maxPrice === undefined || price <= filters.maxPrice;
}

function matches(item: Candidate, filters: Filters, now: Date): boolean {
  const { categoryId, collectionId, search, featured } = filters;
  if (categoryId && item.categoryId !== categoryId) return false;
  if (collectionId && !item.collections.some((c) => c.collectionId === collectionId)) {
    return false;
  }
  if (featured && !item.isFeatured) return false;
  if (search && !matchesText(item, search)) return false;
  return matchesVariant(item, filters) && matchesPrice(item, filters, now);
}

function compareBy(sort: SortOption, now: Date) {
  const newest = (a: Candidate, b: Candidate) =>
    b.createdAt.getTime() - a.createdAt.getTime();
  const price = (a: Candidate, b: Candidate) =>
    effectivePrice(a, now) - effectivePrice(b, now);

  const comparators: Record<SortOption, (a: Candidate, b: Candidate) => number> = {
    newest,
    price_asc: price,
    price_desc: (a, b) => price(b, a),
    name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
    featured: (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || newest(a, b),
  };
  return (a: Candidate, b: Candidate) =>
    comparators[sort](a, b) || a.id.localeCompare(b.id);
}

export function filterAndSort(
  items: Candidate[],
  filters: Filters,
  sort: SortOption,
  now: Date,
): Candidate[] {
  return items.filter((item) => matches(item, filters, now)).sort(compareBy(sort, now));
}
