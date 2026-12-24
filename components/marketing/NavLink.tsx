"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { defaultLocale } from "@/lib/i18n";

/** Link that sets aria-current: "page" on the page itself, "true" on pages below it (`/tools` on `/tools/crs-calculator`). */
export function NavLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  // Prerendered HTML sees `/en/pricing`, the browser `/pricing` (proxy.ts rewrite); strip the prefix so both agree.
  const path = usePathname().replace(new RegExp(`^/${defaultLocale}(?=/|$)`), "");
  const current = path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined;
  return <Link href={href} aria-current={current} {...props} />;
}
