export interface SeedProduct {
  name: string;
  slug: string;
  category: 'vestidos' | 'blusas' | 'calcas' | 'jaquetas';
  collections: ('verao' | 'essenciais' | 'festa')[];
  priceCents: number;
  promo?: { priceCents: number; startsInDays: number; endsInDays: number };
  sizes: string[];
  color: { name: string; hex: string };
  stockPerSize: number;
  status?: 'DRAFT' | 'ARCHIVED';
  isFeatured?: boolean;
  isNew?: boolean;
}

const LETTERS = ['P', 'M', 'G'];
const NUMBERS = ['38', '40', '42'];
const BLACK = { name: 'Preto', hex: '#111111' };
const WHITE = { name: 'Branco', hex: '#FAFAFA' };
const BLUE = { name: 'Azul', hex: '#2F5D8C' };
const GREEN = { name: 'Verde', hex: '#4E6B50' };
const RED = { name: 'Vermelho', hex: '#A8323A' };

export const seedProducts: SeedProduct[] = [
  { name: 'Vestido Midi Linho', slug: 'vestido-midi-linho', category: 'vestidos', collections: ['verao'], priceCents: 18990, sizes: LETTERS, color: GREEN, stockPerSize: 5, isFeatured: true },
  { name: 'Vestido Longo Festa', slug: 'vestido-longo-festa', category: 'vestidos', collections: ['festa'], priceCents: 32990, sizes: LETTERS, color: RED, stockPerSize: 2, promo: { priceCents: 25990, startsInDays: -2, endsInDays: 10 } },
  { name: 'Vestido Curto Floral', slug: 'vestido-curto-floral', category: 'vestidos', collections: ['verao'], priceCents: 14990, sizes: LETTERS, color: BLUE, stockPerSize: 0 },
  { name: 'Blusa Básica Algodão', slug: 'blusa-basica-algodao', category: 'blusas', collections: ['essenciais'], priceCents: 5990, sizes: LETTERS, color: WHITE, stockPerSize: 12, isFeatured: true },
  { name: 'Blusa Canelada', slug: 'blusa-canelada', category: 'blusas', collections: ['essenciais'], priceCents: 7990, sizes: LETTERS, color: BLACK, stockPerSize: 1 },
  { name: 'Camisa de Linho', slug: 'camisa-de-linho', category: 'blusas', collections: ['verao'], priceCents: 12990, sizes: LETTERS, color: WHITE, stockPerSize: 4, promo: { priceCents: 9990, startsInDays: -30, endsInDays: -1 } },
  { name: 'Regata Alça Fina', slug: 'regata-alca-fina', category: 'blusas', collections: ['verao'], priceCents: 4990, sizes: LETTERS, color: RED, stockPerSize: 8, isNew: true },
  { name: 'Calça Jeans Reta', slug: 'calca-jeans-reta', category: 'calcas', collections: ['essenciais'], priceCents: 15990, sizes: NUMBERS, color: BLUE, stockPerSize: 6, isFeatured: true },
  { name: 'Calça Alfaiataria', slug: 'calca-alfaiataria', category: 'calcas', collections: ['festa'], priceCents: 17990, sizes: NUMBERS, color: BLACK, stockPerSize: 3 },
  { name: 'Calça Pantalona', slug: 'calca-pantalona', category: 'calcas', collections: ['verao'], priceCents: 13990, sizes: NUMBERS, color: GREEN, stockPerSize: 4, promo: { priceCents: 11990, startsInDays: 5, endsInDays: 15 } },
  { name: 'Jaqueta Jeans', slug: 'jaqueta-jeans', category: 'jaquetas', collections: ['essenciais'], priceCents: 21990, sizes: LETTERS, color: BLUE, stockPerSize: 3, isNew: true },
  { name: 'Blazer Rascunho', slug: 'blazer-rascunho', category: 'jaquetas', collections: ['festa'], priceCents: 24990, sizes: LETTERS, color: BLACK, stockPerSize: 2, status: 'DRAFT' },
  { name: 'Jaqueta Antiga', slug: 'jaqueta-antiga', category: 'jaquetas', collections: [], priceCents: 19990, sizes: LETTERS, color: BLACK, stockPerSize: 1, status: 'ARCHIVED' },
];
