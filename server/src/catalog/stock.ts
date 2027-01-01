const DAY_MS = 24 * 60 * 60 * 1000;

export function totalStock(variants: { stock: number }[]): number {
  return variants.reduce((sum, variant) => sum + variant.stock, 0);
}

export function isSoldOut(variants: { stock: number }[]): boolean {
  return totalStock(variants) === 0;
}

export function isLowStock(variants: { stock: number }[], threshold: number): boolean {
  const total = totalStock(variants);
  return total > 0 && total < threshold;
}

export function isNewProduct(
  product: { isNew: boolean; createdAt: Date },
  newProductDays: number,
  now: Date,
): boolean {
  const age = now.getTime() - product.createdAt.getTime();
  return product.isNew || age < newProductDays * DAY_MS;
}
