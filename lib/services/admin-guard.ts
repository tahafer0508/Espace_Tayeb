import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminSession, COOKIE_NAME } from "@/lib/services/admin-auth";

/**
 * Server-side guard for admin pages. Call at the top of any admin
 * server component. Redirects to /admin/login when the session is missing
 * or expired.
 */
export async function requireAdmin() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(COOKIE_NAME)?.value)) {
    redirect("/admin/login");
  }
}
