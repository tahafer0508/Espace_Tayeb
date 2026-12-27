
import { getRequestConfig } from "next-intl/server";
import { routing } from "./config";

import fr from "../messages/fr.json";
import ar from "../messages/ar.json";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;

  const locale = routing.locales.includes(
    requestedLocale as (typeof routing.locales)[number]
  )
    ? (requestedLocale as (typeof routing.locales)[number])
    : routing.defaultLocale;

  const messages = locale === "fr" ? fr : ar;

  return {
    locale,
    messages,
    timeZone: "Africa/Casablanca",
  };
});
