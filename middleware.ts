import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/config";

export default createMiddleware(routing);

export const config = {
  matcher: [
    // Skip common static files, Next.js internals and the admin area
    "/((?!api|admin|_next|_vercel|.*\\..*).*)",
  ],
};
