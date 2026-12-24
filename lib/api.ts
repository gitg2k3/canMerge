// Client-side calls to the backend endpoints in spec §3 (`app/api/*`).
// Lead endpoints are live (Payload). Booking and slots stay mocked until the Calendly + Stripe milestone.
import { contactProblem, emailProblem, messageProblem, type ConsentFlags, type ContactDetails } from "./validation";

export type { ConsentFlags, ContactDetails };
export class ApiError extends Error {}

/** POSTs JSON; throws ApiError with the server's visitor-facing message on 4xx/5xx. */
async function post<T>(url: string, data: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
  } catch {
    throw new ApiError("We couldn't reach the server. Check your connection and try again.");
  }
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(json.error ?? "Something went wrong. Please try again.");
  return json;
}
/** Same rules as the server, checked first so the visitor gets instant feedback. */
const check = (problem: string | null) => { if (problem) throw new ApiError(problem); };

/** POST /api/check: save eligibility answers + result + lead (§6.2). */
export async function saveCheck(input: { contact: ContactDetails; consent: ConsentFlags; answers: unknown; result: unknown }) {
  check(contactProblem(input.contact, input.consent));
  return post<{ resultId: string }>("/api/check", { contact: input.contact, consent: input.consent, answers: input.answers });
}

/** POST /api/contact (§6.14). */
export async function sendContact(input: { contact: ContactDetails; consent: ConsentFlags; goal?: string; message: string }) {
  check(contactProblem(input.contact, input.consent) ?? messageProblem(input.message));
  return post<{ ok: true }>("/api/contact", input);
}

const wait = () => new Promise((r) => setTimeout(r, 400));
const id = () => (crypto.randomUUID?.() ?? String(Date.now())).slice(0, 8);

export interface Slot {
  startsAt: string; // ISO UTC
  consultantSlug: string;
}

/** Availability from Cal.com (BACKEND B5). Mock: weekdays 10:00–17:00 Toronto, next 7 days. */
export async function getSlots(consultantSlugs: string[], from = new Date()): Promise<Slot[]> {
  await wait();
  const slots: Slot[] = [];
  for (let d = 1; d <= 9 && slots.length < 40; d++) {
    const day = new Date(from.getTime() + d * 86_400_000);
    if (day.getUTCDay() === 0 || day.getUTCDay() === 6) continue;
    for (const h of [15, 16, 18, 19, 20]) {
      // 15–20 UTC ≈ 10:00–15:00 Toronto in winter. shortcut: mock ignores DST; Cal.com returns real slots.
      const start = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h));
      consultantSlugs.forEach((c, i) => (h + i) % 2 === 0 && slots.push({ startsAt: start.toISOString(), consultantSlug: c }));
    }
  }
  return slots;
}

/** POST /api/booking: creates the booking and returns the Stripe Checkout URL (§8.1). */
export async function createBooking(input: {
  topic: string;
  consultantSlug: string;
  slot: string;
  contact: ContactDetails;
  consent: ConsentFlags;
  agreementVersion: string;
  agreementAccepted: boolean;
  resultId?: string;
  caseSummary?: string;
}) {
  check(contactProblem(input.contact, input.consent));
  if (!input.agreementAccepted) throw new ApiError("Please read and accept the consultation agreement.");
  if (!input.slot) throw new ApiError("Pick a time.");
  await wait();
  // Live: redirect to Stripe Checkout. Mock: go straight to the confirmation step.
  return { bookingId: id(), checkoutUrl: null as string | null };
}

/** POST /api/alerts: draw alerts sign-up (§6.11, explicit opt-in). */
export async function subscribeAlerts(input: { email: string; consent: boolean; crs?: number; categories: string[] }) {
  check(emailProblem(input.email) ?? (input.consent ? null : "Tick the box to agree to receive draw alerts."));
  return post<{ ok: true }>("/api/alerts", input);
}

/** POST /api/email-result: "Email me this result" from a tool (§9). */
export async function emailResult(input: { email: string; consent: boolean; tool: string; result: unknown }) {
  check(emailProblem(input.email) ?? (input.consent ? null : "Tick the box so we can email you this result."));
  return post<{ ok: true }>("/api/email-result", input);
}
