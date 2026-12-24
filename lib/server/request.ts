import "server-only";
import { NextResponse } from "next/server";

export const meta = (req: Request) => ({
  ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown",
  userAgent: (req.headers.get("user-agent") ?? "").slice(0, 500),
});

export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Parses a JSON body; null when it isn't an object. */
export async function body(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const b = await req.json();
    return b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : null;
  } catch { return null; }
}

// shortcut: in-memory, per server instance; on Vercel move to Upstash/Vercel KV before launch.
const hits = new Map<string, number[]>();
/** At most `max` requests per `windowMs` per key. */
export function rateLimited(key: string, max = 5, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

/** Cloudflare Turnstile. Skipped when no secret is configured (local dev). */
export async function captchaOk(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || !token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  }).catch(() => null);
  return !!res?.ok && ((await res.json()) as { success?: boolean }).success === true;
}
