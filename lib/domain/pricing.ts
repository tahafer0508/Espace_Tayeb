import type { Product, Promotion } from "@prisma/client";

/**
 * Compute the price to show / charge for a product given its active promotions.
 * A promotion is "active" when: isActive === true AND now within [startDate, endDate].
 * The effective price is the lowest among:
 *   - promoPrice (absolute) if set,
 *   - base price reduced by discountPct if set.
 * If the product has no base price (on request) but a promo sets an absolute price,
 * that promo price is used and flagged.
 */
export interface PricedProduct {
  product: Product;
  baseTtc: number | null;
  effectiveTtc: number | null; // price to charge
  promo?: Promotion; // active promotion applied (if any)
  discountPct?: number; // effective discount percentage vs base
  isOnRequest: boolean; // no known price
}

export function activePromos(promos: Promotion[], at = new Date()): Promotion[] {
  return promos.filter(
    (p) => p.isActive && p.startDate <= at && p.endDate >= at
  );
}

/**
 * Does a promotion apply to a given product?
 * A promotion targets:
 *   - specific products (m:n `products` list), and/or
 *   - a whole family (`categoryId`),
 *   - or nothing at all → it applies to every product.
 * If several targets are set, matching any of them applies the promo.
 */
export function promoTargetsProduct(
  promo: Promotion & { products?: Array<{ id: string }> },
  product: { id: string; categoryId: string }
): boolean {
  const hasProducts = Boolean(promo.products && promo.products.length > 0);
  const hasCategory = Boolean(promo.categoryId);
  if (!hasProducts && !hasCategory) return true;
  if (hasProducts && promo.products!.some((pp) => pp.id === product.id)) return true;
  if (hasCategory && promo.categoryId === product.categoryId) return true;
  return false;
}

export function effectivePrice(
  product: Product,
  promos: Array<Promotion & { products?: Array<{ id: string }> }>,
  at = new Date()
): PricedProduct {
  const base = product.priceTtc != null ? Number(product.priceTtc) : null;
  const actives = activePromos(promos, at).filter((p) => promoTargetsProduct(p, product));

  if (actives.length === 0) {
    return { product, baseTtc: base, effectiveTtc: base, isOnRequest: base == null };
  }

  // Find the promo yielding the lowest final price (best deal).
  let best: PricedProduct = {
    product,
    baseTtc: base,
    effectiveTtc: base,
    isOnRequest: base == null,
  };

  for (const p of actives) {
    let final: number | null = null;
    if (p.promoPrice != null) {
      final = Number(p.promoPrice);
    } else if (p.discountPct != null && base != null) {
      final = Math.round(base * (1 - Number(p.discountPct) / 100) * 100) / 100;
    }
    if (final == null) continue;
    if (best.effectiveTtc == null || final < best.effectiveTtc) {
      const discountPct =
        base != null && final < base
          ? Math.round(((base - final) / base) * 1000) / 10
          : undefined;
      best = {
        product,
        baseTtc: base,
        effectiveTtc: final,
        discountPct,
        promo: p,
        isOnRequest: false,
      };
    }
  }
  return best;
}
