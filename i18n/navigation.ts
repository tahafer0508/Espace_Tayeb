import { createNavigation } from "next-intl/navigation";
import { routing } from "./config";

// Provides: Link, usePathname, useRouter (with locale-aware push/replace),
// redirect, permanentRedirect, getPathname.
export const { Link, usePathname, useRouter, redirect, permanentRedirect, getPathname } =
  createNavigation(routing);
