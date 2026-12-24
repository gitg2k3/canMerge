"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { locales } from "@/lib/i18n";

export function HeaderFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/" || locales.some((l) => pathname === `/${l}`);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // The transparent home header turns solid while the mobile menu is open. `toggle` doesn't bubble, so capture it.
  useEffect(() => {
    const el = ref.current;
    const onToggle = () => setMenuOpen(!!el?.querySelector("details.mobile-menu[open]"));
    el?.addEventListener("toggle", onToggle, true);
    return () => el?.removeEventListener("toggle", onToggle, true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overlay = isHome && !scrolled && !menuOpen;

  return (
    <header
      ref={ref}
      data-overlay={overlay ? "true" : "false"}
      className={`group/hdr sticky top-0 z-40 transition-colors duration-200 ${
        overlay
          ? "h-[90px] -mb-[90px] bg-transparent pt-2.5 text-white sm:h-[100px] sm:-mb-[100px] sm:pt-5"
          : `${isHome ? "-mb-20 " : ""}h-20 border-b border-line bg-bg/95 text-ink backdrop-blur-md`
      }`}
    >
      {children}
    </header>
  );
}
