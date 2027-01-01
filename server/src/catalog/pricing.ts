export interface PriceFields {
    priceCents: number;
    promoPriceCents: number | null;
    promoStartsAt: Date | null;
    promoEndsAt: Date | null;
}

export function activeSalePrice(product: PriceFields, now: Date): number | null {
    const { promoPriceCents, promoStartsAt, promoEndsAt } = product;
    if (promoPriceCents === null || !promoStartsAt || !promoEndsAt) {
        return null;
    }
    return promoStartsAt <= now && now < promoEndsAt ? promoPriceCents : null;
}

export function effectivePrice(product: PriceFields, now: Date): number {
  return activeSalePrice(product, now) ?? product.priceCents;
}

export function discountPercent(product: PriceFields, now: Date): number | null {
  const sale = activeSalePrice(product, now);
  if (sale === null) return null;
  const percent = Math.floor(((product.priceCents - sale) * 100) / product.priceCents);
  return percent > 0 ? percent : null;
}
