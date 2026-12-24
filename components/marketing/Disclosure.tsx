"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/** Native <details> menu that also closes on outside click, Escape and navigation. */
export function Disclosure({ summary, summaryClass, panelClass, className, openOnHover, children }: {
  summary: ReactNode;
  summaryClass?: string;
  panelClass?: string;
  className?: string;
  /** Mouse only; touch and keyboard still toggle it. */
  openOnHover?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        el.open = false;
        el.querySelector("summary")?.focus();
      } else if (!el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const hover = (e: PointerEvent, open: boolean) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closing.current);
    // The delay lets the mouse cross the gap between the label and the panel.
    closing.current = setTimeout(() => {
      if (ref.current) ref.current.open = open;
    }, open ? 0 : 300);
  };

  return (
    <details
      ref={ref}
      className={className}
      onPointerEnter={(e) => openOnHover && hover(e, true)}
      onPointerLeave={(e) => openOnHover && hover(e, false)}
    >
      <summary
        className={summaryClass}
        onClick={(e) => {
          // Hovering already opened it, so a mouse click must not close it again.
          if (openOnHover && ref.current?.open && (e.nativeEvent as globalThis.PointerEvent).pointerType === "mouse") e.preventDefault();
        }}
      >
        {summary}
      </summary>
      <div className={panelClass}>{children}</div>
    </details>
  );
}
