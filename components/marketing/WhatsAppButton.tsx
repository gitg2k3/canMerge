"use client";
import type { MouseEvent, ReactNode } from "react";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "./icons";

const link = (num: string, text?: string) => `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Pre-filled message includes the current page title (spec §4.4). */
export function WhatsAppButton({ number, className, children }: { number: string; className?: string; children: ReactNode }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = link(number, `Hi CanMerge, I'm looking at "${document.title}" and have a question.`);
    track("whatsapp_clicked", { page: location.pathname });
  };
  return (
    <a href={link(number)} onClick={onClick} target="_blank" rel="noopener noreferrer" className={className}>
      <WhatsAppIcon />
      {children}
    </a>
  );
}
