
import { getRequestConfig } from "next-intl/server";
import { routing } from "./config";
import path from "node:path";
import fs from "node:fs";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;

  const locale = routing.locales.includes(
    requestedLocale as (typeof routing.locales)[number]
  )
    ? requestedLocale!
    : routing.defaultLocale;

  const messagesPath = path.resolve(
    process.cwd(),
    "messages",
    `${locale}.json`
  );

  if (!fs.existsSync(messagesPath)) {
    throw new Error(`Translation file not found: ${messagesPath}`);
  }

  const messages = JSON.parse(
    fs.readFileSync(messagesPath, "utf-8")
  );

  return {
    locale,
    messages,
    timeZone: "Africa/Casablanca",
  };
});
