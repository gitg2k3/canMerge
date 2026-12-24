// Spec §15: events fire only after analytics consent. No vendor yet: this is the single place to wire one in.
import { readConsent } from "./consent";

export type AnalyticsEvent =
  | "goal_picked" | "check_started" | "check_step_completed" | "check_completed" | "lead_saved"
  | "booking_started" | "booking_slot_selected" | "booking_paid" | "tool_used" | "tool_result_emailed"
  | "whatsapp_clicked" | "alert_subscribed" | "language_switched" | "package_viewed";

export function track(event: AnalyticsEvent, props?: Record<string, string | number>) {
  if (typeof window === "undefined" || !readConsent()?.analytics) return;
  // shortcut: logs in dev only; replace with Plausible/PostHog call when the vendor is chosen.
  if (process.env.NODE_ENV === "development") console.debug("[track]", event, props);
}
