export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  salePriceCents: number | null;
  discountPercent: number | null;
  isNew: boolean;
  isLowStock: boolean;
  isSoldOut: boolean;
  imageUrl: string | null;
  imageAlt: string;
  backgroundUrl: string | null;
}

export interface ProductDetail extends ProductCard {
  description: string;
  promoEndsAt: string | null;
  category: { name: string; slug: string };
  images: { url: string; alt: string; kind: 'GALLERY' | 'CUTOUT' }[];
  variants: {
    id: string;
    size: string;
    color: string;
    colorHex: string | null;
    inStock: boolean;
  }[];
}

export interface ProductFacets {
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  minPriceCents: number;
  maxPriceCents: number;
}

export interface CategorySummary {
  name: string;
  slug: string;
}

export interface CollectionSummary {
  name: string;
  slug: string;
  description: string | null;
  backgroundUrl: string | null;
}

export interface BannerInfo {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
}

export interface AnnouncementInfo {
  id: string;
  message: string;
}

export interface SizeGuideInfo {
  name: string;
  columns: string[];
  rows: string[][];
}

export interface StoreInfo {
  storeName: string;
  whatsappNumber: string;
  openingHours: string;
  address: string | null;
  instagramHandle: string | null;
  exchangePolicy: string | null;
}
