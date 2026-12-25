import { getFeaturedProducts, getProducts } from "@/lib/services/catalog.service";
import { Hero } from "@/components/home/Hero";
import { TrustBadges } from "@/components/home/TrustBadges";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { BestSellers } from "@/components/home/BestSellers";
import { PromoBand } from "@/components/home/PromoBand";
import { ReviewsBand } from "@/components/home/ReviewsBand";
import { Newsletter } from "@/components/home/Newsletter";

export default async function HomePage() {
  const [featured, catalog] = await Promise.all([
    getFeaturedProducts(8),
    getProducts({ sort: "price_asc", pageSize: 100 }),
  ]);

  // Best sellers: featured products; if none are flagged, fall back to the first
  // items in the catalog (cheapest first) so the home page is never empty.
  const bestSellers = featured.length > 0 ? featured : catalog.items.slice(0, 8);

  // Promo products for the home page promo band (those with an active promotion)
  const promoProducts = catalog.items.filter((i) => i.promo != null).slice(0, 4);

  return (
    <>
      <Hero />
      <TrustBadges />
      <CategoryGrid />
      <BestSellers products={bestSellers} />
      <PromoBand products={promoProducts} />
      <ReviewsBand />
      <Newsletter />
    </>
  );
}
