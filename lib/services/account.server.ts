import { cookies } from "next/headers";
import { getCustomerByToken } from "./auth.service";

export const CUSTOMER_SESSION_COOKIE = "tayeb_customer_session";

/**
 * Server-side reader for the logged-in customer session.
 * Returns the current customer or null (no session / expired).
 * Call at the top of account pages & to attach orders to a customer.
 */
export async function getAccount() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_SESSION_COOKIE)?.value;
  return getCustomerByToken(token);
}
