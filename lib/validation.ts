// Input rules shared by the browser (instant feedback) and the API routes (the real check).
export interface ContactDetails { name: string; email: string; phone?: string; language?: string }
export interface ConsentFlags { privacy: boolean; marketingEmail?: boolean; marketingWhatsapp?: boolean }

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns the first problem, worded for the visitor, or null. */
export function contactProblem(c: Partial<ContactDetails> | undefined, consent: Partial<ConsentFlags> | undefined): string | null {
  if (!c?.name?.trim()) return "Enter your name.";
  if (c.name.length > 200) return "That name is too long.";
  if (!c.email || !EMAIL.test(c.email) || c.email.length > 254) return "Enter a valid email address.";
  if (c.phone && c.phone.length > 40) return "That phone number is too long.";
  if (!consent?.privacy) return "Please agree to how we'll use your details.";
  return null;
}
export const emailProblem = (email: unknown) => (typeof email === "string" && EMAIL.test(email) && email.length <= 254 ? null : "Enter a valid email address.");
export function messageProblem(message: unknown): string | null {
  if (typeof message !== "string" || message.trim().length < 10) return "Tell us a little more (at least 10 characters).";
  if (message.length > 5000) return "Please keep your message under 5,000 characters.";
  return null;
}
