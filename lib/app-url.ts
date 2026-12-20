import type { NextRequest } from "next/server";

const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
]);

function isLocalUrl(value: string) {
  try {
    return LOCAL_HOSTNAMES.has(new URL(value).hostname);
  } catch {
    return false;
  }
}

export function getAppUrl(request: NextRequest) {
  const configured = process.env.APP_URL?.trim();

  // A leftover localhost APP_URL would send buyers to their own machine.
  // Ignore it when running on Vercel and fall back to the real domain.
  if (configured && !(process.env.VERCEL && isLocalUrl(configured))) {
    return configured.replace(/\/+$/, "");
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
