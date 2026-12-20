import type { NextRequest } from "next/server";

const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
]);

function parseConfiguredUrl(value: string) {
  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

export function getAppUrl(request: NextRequest) {
  const configured = process.env.APP_URL?.trim();
  const parsed = configured ? parseConfiguredUrl(configured) : null;

  // A leftover localhost APP_URL would send buyers to their own machine.
  // Ignore it when running on Vercel and fall back to the real domain.
  // Also normalize to the origin so an accidental path (e.g. /api/stripe/checkout)
  // cannot corrupt the Stripe redirect URLs.
  if (parsed && !(process.env.VERCEL && LOCAL_HOSTNAMES.has(parsed.hostname))) {
    return parsed.origin;
  }

  // Vercel provides the stable production domain at runtime.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  // Fallback for preview deployments.
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // Local dev or self-hosted deployments.
  return request.nextUrl.origin.replace(/\/+$/, "");
}
