import { getReviews } from "@/lib/services/order.service";
import { getTranslations } from "next-intl/server";

const AVATARS = ["bg-primary/10 text-primary", "bg-secondary/10 text-secondary", "bg-blue-500/10 text-blue-600", "bg-purple-500/10 text-purple-600"];

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center text-yellow-400 text-sm" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={`fa-solid ${i <= rating ? "fa-star" : "fa-star text-gray-200"}`}></i>
      ))}
    </div>
  );
}

export async function ReviewsBand() {
  const t = await getTranslations("reviews");
  const orders = await getReviews(10);

  if (orders.length === 0) return null;

  const items = [...orders, ...orders];

  return (
    <section className="py-16 bg-white border-y border-gray-100 overflow-hidden">
      <div className="container mx-auto px-4 mb-8 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-dark mb-2">{t("title")}</h2>
        <div className="w-20 h-1 bg-primary rounded-full mx-auto mb-4"></div>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent z-10 rtl:bg-gradient-to-l rtl:from-white"></div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent z-10 rtl:bg-gradient-to-r rtl:from-white"></div>

        <div className="reviews-marquee flex gap-4 w-max">
          {items.map((o, idx) => {
            const initials = (o.customer?.name ?? "C").trim().split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
            return (
              <div key={`${o.id}-${idx}`} className="w-72 shrink-0 bg-gray-50 border border-gray-100 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${AVATARS[idx % AVATARS.length]}`}>
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-dark text-sm truncate">{o.customer?.name ?? "Client"}</p>
                    <Stars rating={o.rating ?? 0} />
                  </div>
                </div>
                {o.comment ? (
                  <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">{o.comment}</p>
                ) : (
                  <p className="text-sm text-gray-400 italic">Commande {o.orderNumber}</p>
                )}
                <p className="text-xs text-gray-400 mt-3">{o.orderNumber}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
