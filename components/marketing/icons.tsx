// Standard shadcn/ui icon library (lucide-react) wrappers + WhatsApp brand mark.
import {
  ArrowRight as LucideArrowRight,
  ArrowUpRight as LucideArrowUpRight,
  ChevronDown as LucideChevronDown,
  Grip as LucideGrip,
  Phone as LucidePhone,
  Plus as LucidePlus,
  X as LucideX,
} from "lucide-react";

export const ChevronDown = () => (
  <LucideChevronDown size={20} strokeWidth={2} aria-hidden className="chev transition-transform" />
);
export const MenuIcon = () => <LucideGrip size={22} strokeWidth={2} aria-hidden />;
export const CloseIcon = () => <LucideX size={24} strokeWidth={2} aria-hidden />;
export const ArrowRight = () => <LucideArrowRight size={18} strokeWidth={2} aria-hidden />;
export const ArrowUpRight = () => <LucideArrowUpRight size={18} strokeWidth={2} aria-hidden />;
export const PlusIcon = () => <LucidePlus size={18} strokeWidth={2} aria-hidden />;
export const PhoneIcon = () => <LucidePhone size={20} strokeWidth={2} aria-hidden />;

export const WhatsAppIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
  </svg>
);

/** Oversized corner mark for dark panels. */
export const StarMark = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 120 120" className={`pointer-events-none absolute -z-10 text-brand ${className}`} fill="none" stroke="currentColor" strokeWidth={18} strokeLinecap="round">
    <path d="M60 12v96M18.4 36l83.2 48M101.6 36 18.4 84" />
  </svg>
);
