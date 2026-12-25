import { useTranslations } from "next-intl";

export function TrustBadges() {
  const t = useTranslations("trust");
  const items = [
    {
      icon: "fa-boxes-stacked",
      bg: "bg-green-50",
      color: "text-primary",
      title: t("wholesaleRetail"),
      desc: t("wholesaleRetailDesc"),
    },
    {
      icon: "fa-truck-fast",
      bg: "bg-orange-50",
      color: "text-secondary",
      title: t("fastDelivery"),
      desc: t("fastDeliveryDesc"),
    },
    {
      icon: "fa-hand-holding-dollar",
      bg: "bg-blue-50",
      color: "text-blue-600",
      title: t("codPayment"),
      desc: t("codPaymentDesc"),
    },
    {
      icon: "fa-headset",
      bg: "bg-purple-50",
      color: "text-purple-600",
      title: t("customerService"),
      desc: t("customerServiceDesc"),
    },
  ];

  return (
    <section className="bg-white border-b border-gray-200 shadow-sm relative z-20 -mt-8 mx-4 md:mx-auto md:max-w-6xl rounded-2xl">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-gray-100">
          {items.map((it) => (
            <div key={it.title} className="p-4 flex flex-col items-center group">
              <div
                className={`w-14 h-14 ${it.bg} ${it.color} rounded-full flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}
              >
                <i className={`fa-solid ${it.icon}`}></i>
              </div>
              <h3 className="font-bold text-dark mb-1 text-lg">{it.title}</h3>
              <p className="text-sm text-gray-500">{it.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
