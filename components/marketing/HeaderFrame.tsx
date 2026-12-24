"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { locales } from "@/lib/i18n";

export function HeaderFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/" || locales.some((l) => pathname === `/${l}`);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // The transparent home header turns solid while the mobile menu is open. `toggle` doesn't bubble, so capture it.
  useEffect(() => {
    const el = ref.current;
    const onToggle = () => setMenuOpen(!!el?.querySelector("details.mobile-menu[open]"));
    el?.addEventListener("toggle", onToggle, true);
    return () => el?.removeEventListener("toggle", onToggle, true);
  }, []);

  useEffect(() => {
    const el = ref.current;
    let last = window.scrollY;
    // Slides away while scrolling down, returns on scroll up; stays while a menu is open or the keyboard is in it.
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      if (Math.abs(y - last) <= 8) return;
      setHidden(y > last && y > 120 && !el?.querySelector("details[open], :focus-visible"));
      last = y;
    };
    const show = () => setHidden(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    el?.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", onScroll);
      el?.removeEventListener("focusin", show);
    };
  }, []);

  const overlay = isHome && !scrolled && !menuOpen;

  return (
    <header
      ref={ref}
      data-overlay={overlay ? "true" : "false"}
      className={`group/hdr sticky top-0 z-40 transition-[translate,background-color,border-color] duration-200 ${hidden ? "-translate-y-full" : ""} ${
        overlay
          ? "h-[90px] -mb-[90px] bg-transparent pt-2.5 text-white sm:h-[100px] sm:-mb-[100px] sm:pt-5"
          : `${isHome ? "-mb-20 " : ""}h-20 border-b border-line bg-bg/95 text-ink backdrop-blur-md`
      }`}
    >
      {children}
    </header>
  );
}
