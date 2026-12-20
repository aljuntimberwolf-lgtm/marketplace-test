import type { NextRequest } from "next/server";

export function getAppUrl(request: NextRequest) {
  const configured = process.env.APP_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  // Vercel provides the stable production domain at runtime.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  // Local dev or self-hosted deployments.
  return request.nextUrl.origin.replace(/\/+$/, "");
}
