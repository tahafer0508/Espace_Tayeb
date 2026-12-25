import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stateless admin session (no DB table needed).
 *
 * The cookie holds  `<expMs>.<hmac>` where the HMAC is computed over `expMs`
 * with the ADMIN_PASSWORD as the shared secret. Valid for 12 hours.
 *
 * NOTE: This is a light guard for a single-operator site. The password itself
 * is never stored in the cookie; only its signature proves we issued the token.
 */

const COOKIE_NAME = "tayeb_admin_session";
const TTL_MS = 12 * 3600_000;

function hmac(value: string): string {
  const secret = process.env.ADMIN_PASSWORD || "";
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createAdminSessionCookie(): string {
  const exp = String(Date.now() + TTL_MS);
  return `${exp}.${hmac(exp)}`;
}

export function verifyAdminSession(token: string | undefined | null): boolean {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  if (Number(exp) < Date.now()) return false;
  const expected = hmac(exp);
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export { COOKIE_NAME };

/**
 * Shared guard for API routes: returns true when the request carries a
 * valid admin session cookie. API routes use this; server components use
 * requireAdmin() from admin-guard.ts.
 */
export async function isAdminSession(): Promise<boolean> {
  const jar = await cookies();
  return verifyAdminSession(jar.get(COOKIE_NAME)?.value);
}
