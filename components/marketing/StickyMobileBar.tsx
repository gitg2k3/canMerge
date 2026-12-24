"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { WhatsAppButton } from "./WhatsAppButton";

/** <768px only; slides away while scrolling down, returns on scroll up (spec §4.4). */
export function StickyMobileBar({ checkHref, checkLabel, whatsapp, whatsappLabel }: {
  checkHref: string;
  checkLabel: string;
  whatsapp: string;
  whatsappLabel: string;
}) {
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 8) setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The quiz and booking flows have their own primary buttons at the bottom.
  if (/\/(check|book)$/.test(pathname)) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 p-3 backdrop-blur transition-transform duration-200 sm:hidden ${hidden ? "translate-y-full" : ""}`}
    >
      <div className="flex gap-3">
        <Link href={checkHref} className="btn btn-primary flex-1" tabIndex={hidden ? -1 : 0}>{checkLabel}</Link>
        <WhatsAppButton number={whatsapp} className="btn btn-secondary">
          <span className="sr-only">{whatsappLabel}</span>
        </WhatsAppButton>
      </div>
    </div>
  );
}
