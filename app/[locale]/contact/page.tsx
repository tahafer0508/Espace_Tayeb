import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact/ContactForm";

export default async function ContactPage() {
  const t = await getTranslations("contact");

  const info = [
    { icon: "fa-location-dot", title: "Adresse", body: "Maghreb Arabi, Kenitra, Maroc" },
    { icon: "fa-phone", title: "Téléphone", body: "+212 6 00 00 00 00" },
    { icon: "fa-envelope", title: "Email", body: "contact@tayebalimentation.ma" },
    { icon: "fa-clock", title: "Horaires", body: "Lun – Ven : 9h00 – 23h00 · Dim : 9h00 – 23h00" },
  ];

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-14">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Info column */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-dark mb-3">{t("title")}</h1>
            <div className="w-24 h-1.5 bg-primary rounded-full mb-6"></div>
            <p className="text-gray-600 text-lg mb-10 leading-relaxed">{t("subtitle")}</p>

            <div className="space-y-6">
              {info.map((row) => (
                <div key={row.title} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-50 text-primary flex items-center justify-center shrink-0 text-lg">
                    <i className={`fa-solid ${row.icon}`}></i>
                  </div>
                  <div>
                    <h3 className="font-bold text-dark mb-1">{row.title}</h3>
                    <p className="text-gray-500 text-sm">{row.body}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Google Maps */}
            <div className="mt-10 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
              <iframe
                title="Tayeb Alimentation - Kenitra"
                src="https://maps.google.com/maps?q=Maghreb%20Arabi%2C%20Kenitra%2C%20Morocco&output=embed"
                className="w-full h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Form column */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
