"use client";
import type { ReactNode } from "react";

/** Uses the browser's "Save as PDF" via print; the print stylesheet shows only `.print-area`. */
export function PrintButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      {children}
    </button>
  );
}
